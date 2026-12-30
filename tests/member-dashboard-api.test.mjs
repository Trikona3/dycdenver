import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

test('member dashboard and registration routes enforce ownership across PocketBase and D1', async () => {
  const entry = path.resolve('dist/apps/web/server/index.js');
  assert.match(fs.readFileSync(entry, 'utf8'), /server\/cloudflare\.ts/, 'Run npm run build:cloudflare first.');
  const originalFetch = globalThis.fetch;
  const envNames = ['NODE_ENV', 'POCKETBASE_URL', 'PB_SUPERUSER_EMAIL', 'PB_SUPERUSER_PASSWORD', 'TURNSTILE_SECRET_KEY', 'WEBSITE_DOMAIN'];
  const previousEnv = Object.fromEntries(envNames.map(name => [name, process.env[name]]));
  process.env.NODE_ENV = 'production';
  process.env.POCKETBASE_URL = 'https://member-dashboard-test.invalid';
  process.env.PB_SUPERUSER_EMAIL = 'offline-admin@example.invalid';
  process.env.PB_SUPERUSER_PASSWORD = 'offline-test-password';
  process.env.TURNSTILE_SECRET_KEY = 'offline-turnstile-test-secret';
  process.env.WEBSITE_DOMAIN = 'dycdenver.org';

  const member = { id: 'member000000001', email: 'meera@example.org', name: 'Meera', verified: false, role: 'member', collectionName: 'users' };
  const eventA = 'event0000000001';
  const eventB = 'event0000000002';
  const eventGuest = 'event0000000003';
  const eventOther = 'event0000000004';
  const owned = { accountId: member.id, event: [eventA, eventB], email: 'guest@example.org', phone: 'private', remarks: 'private', created: '2026-12-30T10:00:00Z' };
  const guest = { email: member.email, event: eventGuest, created: '2026-12-29T10:00:00Z' };
  const other = { accountId: 'other0000000001', email: member.email, event: eventOther, created: '2026-12-28T10:00:00Z' };
  const token = payload => `offline.${Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600, ...payload })).toString('base64url')}.offline`;
  const adminToken = token({ id: 'admin0000000001', collectionId: '_superusers' });
  let confirmationFails = false;
  let fetchedEvents = [];
  let queriedFilters = [];
  let outboundCalls = 0;

  // Every outbound request is intercepted. No accounts are created on a real
  // backend and no verification, reset or registration email can be sent.
  globalThis.fetch = async (input, options = {}) => {
    outboundCalls++;
    const url = new URL(String(input));
    if (url.origin === 'https://challenges.cloudflare.com' && url.pathname.endsWith('/siteverify')) {
      return Response.json({ success: true, hostname: 'dycdenver.org' });
    }
    assert.equal(url.origin, 'https://member-dashboard-test.invalid', 'Unexpected outbound request');
    if (url.pathname === '/api/health') return Response.json({ code: 200 });
    if (url.pathname === '/api/collections/_superusers/auth-with-password') {
      return Response.json({ token: adminToken, record: { id: 'admin0000000001', collectionName: '_superusers' } });
    }
    if (url.pathname === '/api/collections/users/auth-refresh') {
      const authorization = new Headers(options.headers).get('Authorization');
      return authorization === 'valid-member-session'
        ? Response.json({ token: 'refreshed-member-session', record: member })
        : Response.json({ message: 'Invalid session', data: {} }, { status: 401 });
    }
    if (url.pathname === '/api/collections/registrations/records') {
      queriedFilters.push(url.searchParams.get('filter'));
      // Deliberately include foreign records: the response must still enforce
      // ownership and strip registration contact fields before returning data.
      return Response.json({ items: [owned, guest, other], totalPages: 1, page: 1, totalItems: 3 });
    }
    if (url.pathname.startsWith('/api/collections/events/records/')) {
      const id = url.pathname.split('/').at(-1);
      fetchedEvents.push(id);
      return Response.json({ id, title: `Event ${id}`, date: '2027-01-02T02:00:00Z', endDate: '', location: 'Temple', type: 'event', extraPrivateField: 'must-not-leak' });
    }
    if (url.pathname === '/api/registrations/send-confirmation') {
      return Response.json(confirmationFails ? { message: 'Offline simulated email failure' } : { ok: true }, { status: confirmationFails ? 502 : 200 });
    }
    throw new Error(`Unexpected backend path: ${url.pathname}`);
  };

  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('CREATE TABLE submissions (id TEXT PRIMARY KEY, collection TEXT NOT NULL, payload TEXT NOT NULL, created TEXT NOT NULL)');
  const db = {
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      return {
        run: async () => statement.run(),
        bind: (...args) => ({ run: async () => statement.run(...args), all: async () => ({ results: statement.all(...args) }), first: async () => statement.get(...args) || null }),
      };
    },
  };
  const workerEnv = { POCKETBASE_URL: process.env.POCKETBASE_URL, SUBMISSIONS: db, ASSETS: { fetch: async () => new Response(null, { status: 404 }) } };
  try {
    const { default: worker } = await import(pathToFileURL(entry));
    let ip = 1;
    const request = (route, { method = 'POST', auth = 'valid-member-session', body } = {}) => worker.fetch(new Request(`https://dycdenver.org${route}`, {
      method, headers: { ...(auth ? { Authorization: `Bearer ${auth}` } : {}), 'Content-Type': 'application/json', 'CF-Connecting-IP': `192.0.2.${ip++}` },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }), workerEnv);

    let before = outboundCalls;
    assert.equal((await request('/api/my-events', { auth: null })).status, 401);
    assert.equal(outboundCalls, before);
    assert.equal((await request('/api/my-events', { auth: 'invalid-session' })).status, 401);
    assert.equal((await request('/api/my-events', { method: 'GET' })).status, 405);

    let response = await request('/api/my-events', { body: { email: 'someone-else@example.org', accountId: other.accountId } });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    let result = await response.json();
    assert.deepEqual(result.items.map(event => event.id).sort(), [eventA, eventB]);
    assert.ok(queriedFilters.every(filter => filter.includes(member.id) && !filter.includes('someone-else')));
    assert.ok(!fetchedEvents.includes(eventOther));
    assert.ok(!JSON.stringify(result).includes('private'));
    assert.ok(!JSON.stringify(result).includes(member.email));

    member.verified = true;
    response = await request('/api/my-events');
    result = await response.json();
    assert.deepEqual(result.items.map(event => event.id).sort(), [eventA, eventB, eventGuest]);
    assert.ok(queriedFilters.at(-1).includes('email:lower'));
    member.verified = false;

    confirmationFails = true;
    const registration = { type: 'registration', name: 'Meera', email: member.email, phone: '3035550100', event: [eventA, eventB], turnstileToken: 'offline-member-token', accountId: other.accountId };
    response = await request('/api/submit', { body: registration });
    assert.equal(response.status, 502);
    result = await response.json();
    assert.equal(result.registrationSaved, true);
    const saved = JSON.parse(sqlite.prepare('SELECT payload FROM submissions WHERE id = ?').get(result.id).payload);
    assert.equal(saved.accountId, member.id);
    assert.deepEqual(saved.event, [eventA, eventB]);

    response = await request('/api/my-events');
    result = await response.json();
    assert.deepEqual(result.items.map(event => event.id).sort(), [eventA, eventB], 'Legacy and D1 duplicates must not duplicate cards');

    before = sqlite.prepare('SELECT count(*) AS count FROM submissions').get().count;
    response = await request('/api/submit', { auth: 'invalid-session', body: { ...registration, turnstileToken: 'offline-invalid-session-token' } });
    assert.equal(response.status, 401);
    assert.equal(sqlite.prepare('SELECT count(*) AS count FROM submissions').get().count, before);

    const page = await request('/account', { method: 'GET' });
    const html = await page.text();
    assert.equal(page.status, 200);
    assert.ok(!html.includes(member.email), 'Shared HTML must not contain account information');
    assert.ok(!html.includes(owned.remarks), 'Shared HTML must not contain private registration data');
  } finally {
    sqlite.close();
    globalThis.fetch = originalFetch;
    for (const name of envNames) {
      if (previousEnv[name] === undefined) delete process.env[name];
      else process.env[name] = previousEnv[name];
    }
  }
});
