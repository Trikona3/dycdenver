import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { denverDay, denverInstant } from '../apps/web/src/lib/recurring-classes.ts';

test('real isolated PocketBase: migrations, schedule exceptions, private links and class enrolments', { timeout: 30000 }, async t => {
  const binary = path.resolve(process.env.POCKETBASE_TEST_BIN || `apps/pocketbase/pocketbase${process.platform === 'win32' ? '.exe' : ''}`);
  try { await fs.access(binary); } catch { t.skip('Set POCKETBASE_TEST_BIN to run the isolated database integration test.'); return; }
  const root = process.cwd();
  await fs.mkdir('.cache', { recursive: true });
  const scratch = await fs.mkdtemp(path.join(root, '.cache/recurring-backend-'));
  await fs.mkdir(path.join(scratch, 'hooks'));
  const reservation = net.createServer();
  reservation.listen(0, '127.0.0.1'); await once(reservation, 'listening');
  const port = reservation.address().port; await new Promise(resolve => reservation.close(resolve));
  const origin = `http://127.0.0.1:${port}`;
  const envNames = ['NODE_ENV', 'POCKETBASE_URL', 'PB_SUPERUSER_EMAIL', 'PB_SUPERUSER_PASSWORD', 'TURNSTILE_SECRET_KEY', 'WEBSITE_DOMAIN'];
  const previousEnv = Object.fromEntries(envNames.map(name => [name, process.env[name]]));
  Object.assign(process.env, { NODE_ENV: 'production', POCKETBASE_URL: origin, PB_SUPERUSER_EMAIL: 'isolated-admin@example.invalid', PB_SUPERUSER_PASSWORD: 'isolated-test-password-123', TURNSTILE_SECRET_KEY: 'isolated-turnstile-secret', WEBSITE_DOMAIN: 'dycdenver.org' });
  const backend = spawn(binary, ['serve', `--http=127.0.0.1:${port}`, `--dir=${path.join(scratch, 'data')}`, `--migrationsDir=${path.join(root, 'apps/pocketbase/pb_migrations')}`, `--hooksDir=${path.join(scratch, 'hooks')}`, '--automigrate=false'], { env: process.env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; backend.stdout.on('data', data => { log += data; }); backend.stderr.on('data', data => { log += data; });
  const exited = once(backend, 'exit');
  const originalFetch = globalThis.fetch;
  let confirmations = 0;
  globalThis.fetch = async (input, options) => {
    const url = new URL(String(input));
    if (url.origin === 'https://challenges.cloudflare.com') return Response.json({ success: true, hostname: 'dycdenver.org' });
    assert.equal(url.origin, origin, 'The integration test must never contact live services');
    if (url.pathname === '/api/registrations/send-confirmation') { confirmations++; return Response.json({ ok: true }); }
    return originalFetch(input, options);
  };
  try {
    let healthy = false;
    for (let attempt = 0; attempt < 80; attempt++) {
      if (backend.exitCode !== null) throw new Error(`Isolated backend failed: ${log}`);
      if ((await originalFetch(`${origin}/api/health`).catch(() => null))?.ok) { healthy = true; break; }
      await new Promise(resolve => setTimeout(resolve, 75));
    }
    assert.ok(healthy, `Isolated database must start: ${log}`);
    const direct = async (route, { method = 'GET', data, token } = {}) => {
      const response = await fetch(`${origin}/api/${route}`, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: token } : {}) }, ...(data ? { body: JSON.stringify(data) } : {}) });
      const body = await response.json();
      assert.ok(response.ok, `${method} ${route}: ${JSON.stringify(body)}`); return body;
    };
    const admin = await direct('collections/_superusers/auth-with-password', { method: 'POST', data: { identity: process.env.PB_SUPERUSER_EMAIL, password: process.env.PB_SUPERUSER_PASSWORD } });
    const { default: worker } = await import(pathToFileURL(path.resolve('dist/apps/web/server/index.js')));
    const workerEnv = { POCKETBASE_URL: origin, ASSETS: { fetch: async () => new Response(null, { status: 404 }) } };
    let ip = 1;
    const request = (route, data, token = admin.token) => worker.fetch(new Request(`https://dycdenver.org${route}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), 'CF-Connecting-IP': `192.0.2.${ip++}` }, body: JSON.stringify(data) }), workerEnv);
    const adminCall = async data => { const response = await request('/api/admin', data); const result = await response.json(); assert.equal(response.status, 200, JSON.stringify(result)); return result; };
    const day = denverDay(new Date(Date.now() + 86400000));
    const weekday = String(new Date(`${day}T12:00:00Z`).getUTCDay());
    const skipDay = denverDay(new Date(Date.now() + 8 * 86400000));
    const data = { title: 'Isolated Gita class', type: 'class', startDate: day, startTime: '16:30', durationMinutes: 60, weekdays: [weekday], weekInterval: 1, excludedDates: [skipDay], active: true, whatsappUrl: 'https://chat.whatsapp.com/IsolatedInvite' };
    const { id } = await adminCall({ operation: 'save_series', data });
    assert.ok(id);
    const list = async () => (await direct(`collections/events/records?perPage=500&filter=${encodeURIComponent(`seriesId="${id}"`)}`, { token: admin.token })).items;
    let sessions = await list();
    assert.ok(sessions.length >= 11);
    assert.ok(!sessions.some(event => event.occurrenceDate === skipDay));
    assert.equal((await direct(`collections/class_series/records/${id}`)).whatsappUrl, undefined);
    assert.equal((await direct(`collections/class_series/records/${id}`, { token: admin.token })).whatsappUrl, data.whatsappUrl, 'The server must be able to read hidden links');
    const ids = sessions.map(event => event.id).sort();
    await worker.scheduled();
    assert.deepEqual((await list()).map(event => event.id).sort(), ids, 'Daily extension is idempotent');
    const first = sessions.sort((a, b) => a.date.localeCompare(b.date))[0];
    const changed = sessions[1];
    await adminCall({ operation: 'save_event', id: changed.id, data: { ...changed, date: denverInstant(changed.occurrenceDate, '17:00'), endDate: denverInstant(changed.occurrenceDate, '18:00') } });
    await adminCall({ operation: 'set_session_status', id: first.id, cancelled: true });
    await adminCall({ operation: 'save_series', id, data: { ...data, startTime: '15:00', location: 'New venue' } });
    sessions = await list();
    assert.equal(sessions.find(event => event.id === first.id).cancelled, true);
    assert.equal(new Date(sessions.find(event => event.id === changed.id).date).toISOString(), denverInstant(changed.occurrenceDate, '17:00'));
    const ordinary = sessions.find(event => !event.isException);
    assert.equal(new Date(ordinary.date).toISOString(), denverInstant(ordinary.occurrenceDate, '15:00'));
    await adminCall({ operation: 'save_series', id, data: { ...data, active: false } });
    assert.ok((await list()).every(event => event.cancelled));
    await adminCall({ operation: 'save_series', id, data });
    sessions = await list();
    assert.equal(sessions.find(event => event.id === first.id).cancelled, true, 'Manually skipped dates must remain skipped after a pause');
    assert.equal(sessions.find(event => event.id === changed.id).cancelled, false, 'A changed session must resume after a pause');
    assert.equal(new Date(sessions.find(event => event.id === changed.id).date).toISOString(), denverInstant(changed.occurrenceDate, '17:00'));
    const member = await direct('collections/users/records', { method: 'POST', token: admin.token, data: { email: 'member@example.invalid', password: 'member-test-password-123', passwordConfirm: 'member-test-password-123', role: 'member' } });
    const memberAuth = await direct('collections/users/auth-with-password', { method: 'POST', data: { identity: member.email, password: 'member-test-password-123' } });
    assert.equal((await request('/api/admin', { operation: 'list_series' }, memberAuth.token)).status, 403);
    const join = await request('/api/submit', { type: 'registration', name: 'Member', email: member.email, registrationKind: 'series', seriesId: id, turnstileToken: 'isolated-class-join', accountId: 'other0000000001' }, memberAuth.token);
    assert.equal(join.status, 200); assert.equal((await join.json()).whatsappUrl, data.whatsappUrl);
    assert.equal(confirmations, 1, 'Email delivery is mocked');
    const mine = await (await request('/api/my-events', {}, memberAuth.token)).json();
    assert.equal(mine.classes.length, 1); assert.equal(mine.classes[0].id, id); assert.equal(mine.classes[0].whatsappUrl, data.whatsappUrl); assert.equal(mine.items.length, 0);
    const registration = (await direct('collections/registrations/records', { token: admin.token })).items[0];
    assert.equal(registration.accountId, member.id); assert.deepEqual(registration.event, []); assert.equal(registration.phone, '');
    const blocked = await request('/api/submit', { type: 'registration', name: 'Member', email: member.email, event: [first.id], turnstileToken: 'isolated-skipped-session' }, memberAuth.token);
    assert.equal(blocked.status, 400);
    const publicPage = await worker.fetch(new Request(`https://dycdenver.org/classes/${id}`), workerEnv);
    assert.equal(publicPage.status, 200); assert.ok(!(await publicPage.text()).includes('IsolatedInvite'));
    const allEvents = await worker.fetch(new Request('https://dycdenver.org/events'), workerEnv);
    assert.ok(!(await allEvents.text()).includes('IsolatedInvite'));
    const source = await direct('collections/events/records', { method: 'POST', token: admin.token, data: { title: 'Existing class', type: 'class', date: denverInstant(day, '10:00'), endDate: denverInstant(day, '11:00') } });
    const oldRegistration = await direct('collections/registrations/records', { method: 'POST', token: admin.token, data: { name: 'Earlier member', email: 'earlier@example.invalid', event: [source.id], accountId: member.id } });
    const converted = await adminCall({ operation: 'save_series', sourceEventId: source.id, data: { ...data, title: source.title, startTime: '10:00' } });
    assert.ok(converted.id);
    assert.equal((await direct(`collections/events/records/${source.id}`, { token: admin.token })).seriesId, converted.id);
    assert.deepEqual((await direct(`collections/registrations/records/${oldRegistration.id}`, { token: admin.token })).event, [source.id], 'Conversion must retain earlier registrations');
    assert.equal((await adminCall({ operation: 'save_series', sourceEventId: source.id, data: { ...data, title: source.title, startTime: '10:00' } })).id, converted.id, 'Retry must reuse the same class');
    const yesterday = denverDay(new Date(Date.now() - 86400000));
    const past = await direct('collections/events/records', { method: 'POST', token: admin.token, data: { title: 'Historic title', type: 'class', date: denverInstant(yesterday, '10:00'), endDate: denverInstant(yesterday, '11:00'), seriesId: converted.id, occurrenceDate: yesterday } });
    await adminCall({ operation: 'save_series', id: converted.id, data: { ...data, title: 'Updated future title' } });
    const preserved = await direct(`collections/events/records/${past.id}`, { token: admin.token });
    assert.equal(preserved.title, 'Historic title'); assert.equal(preserved.cancelled, false);
    assert.equal((await request('/api/admin', { operation: 'delete_event', id: source.id })).status, 400);
    const listed = await adminCall({ operation: 'list', collection: 'registrations' });
    assert.equal(listed.items.find(record => record.registrationKind === 'series').seriesTitle, data.title);
  } finally {
    globalThis.fetch = originalFetch;
    backend.kill(); await exited;
    for (const name of envNames) { if (previousEnv[name] === undefined) delete process.env[name]; else process.env[name] = previousEnv[name]; }
  }
});
