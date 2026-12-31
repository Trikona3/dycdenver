import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { hash } from 'bcryptjs';

test('administrator image uploads: authorization, 5 MB cap, type checks, folders, readback and saved event/class images', async t => {
  process.env.NODE_ENV = 'production';
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync('migrations/0001_cloudflare_backend.sql', 'utf8'));
  const db = { prepare(sql) { const statement = sqlite.prepare(sql); const bind = (...args) => ({ run: async () => statement.run(...args), all: async () => ({ results: statement.all(...args) }), first: async () => statement.get(...args) || null }); return { ...bind(), bind }; } };
  const password = 'only-local-image-test-password'; const passwordHash = await hash(password, 4); const now = new Date().toISOString();
  for (const role of ['admin', 'member']) sqlite.prepare('INSERT INTO users(id,email,name,password_hash,role,verified,session_version,created,updated) VALUES(?,?,?,?,?,?,?,?,?)').run(role.padEnd(15, '0'), `${role}@example.invalid`, role, passwordHash, role, 1, 1, now, now);
  const objects = new Map();
  const env = {
    SUBMISSIONS: db, AUTH_SECRET: 'isolated-image-test-secret-at-least-32-characters',
    ASSETS: { fetch: async () => new Response(null, { status: 404 }) },
    IMAGES: {
      async put(key, bytes, options) { objects.set(key, { bytes: Uint8Array.from(bytes), httpMetadata: options.httpMetadata }); },
      async get(key) { const object = objects.get(key); return object ? { ...object, size: object.bytes.length, body: new Blob([object.bytes]).stream(), httpEtag: `"${key}"` } : null; },
    },
  };
  const { default: worker } = await import(pathToFileURL(new URL('../dist/apps/web/server/index.js', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')));
  let sequence = 1;
  const request = (path, options = {}, bindings = env) => worker.fetch(new Request(`https://dycdenver.org${path}`, { ...options, headers: { 'CF-Connecting-IP': `198.51.100.${sequence++}`, ...options.headers } }), bindings);
  const post = async (body, token) => { const response = await request('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: token }, body: JSON.stringify(body) }); assert.equal(response.status, 200, await response.clone().text()); return response.json(); };
  const login = async role => (await (await request('/api/identity/api/collections/users/auth-with-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identity: `${role}@example.invalid`, password }) })).json()).token;
  const admin = await login('admin'); const member = await login('member'); assert.ok(admin); assert.ok(member);
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aEtcAAAAASUVORK5CYII=', 'base64');
  const upload = (bytes = png, token = admin, folder = 'events', type = 'image/png', extra = {}, bindings = env) => request(`/api/admin/images?folder=${encodeURIComponent(folder)}`, { method: 'POST', body: bytes, ...extra, headers: { 'Content-Type': type, ...(token ? { Authorization: token } : {}), ...extra.headers } }, bindings);
  try {
    await t.test('uploads require a current administrator session', async () => {
      assert.equal((await upload(png, '')).status, 401);
      assert.equal((await upload(png, 'expired-token')).status, 401);
      assert.equal((await upload(png, member)).status, 403);
      assert.equal((await request('/api/admin/images')).status, 405);
      assert.equal(objects.size, 0);
    });
    await t.test('rejects empty, disguised, unsupported and invalid-folder uploads before storage', async () => {
      for (const response of [await upload(new Uint8Array()), await upload(Buffer.from('<svg onload="alert(1)"></svg>')), await upload(png, admin, 'events', 'image/jpeg'), await upload(png, admin, '../assets'), await upload(png, admin, 'events', 'image/svg+xml')]) assert.equal(response.status, 400);
      assert.equal(objects.size, 0);
    });
    await t.test('5 MB is accepted; larger declared and streamed bodies are rejected', async () => {
      const maximum = Buffer.alloc(5 * 1024 * 1024); png.copy(maximum);
      assert.equal((await upload(maximum)).status, 201);
      const before = objects.size;
      const large = Buffer.alloc(maximum.length + 1); png.copy(large);
      const response = await upload(large); assert.equal(response.status, 413); assert.match((await response.json()).error, /5 MB/);
      assert.equal((await upload(png, admin, 'events', 'image/png', { headers: { 'Content-Length': String(large.length) } })).status, 413);
      const stream = new ReadableStream({ start(controller) { controller.enqueue(maximum); controller.enqueue(Uint8Array.of(0)); controller.close(); } });
      assert.equal((await upload(stream, admin, 'events', 'image/png', { duplex: 'half' })).status, 413);
      assert.equal(objects.size, before);
    });
    let eventImage; let classImage;
    await t.test('events/classes get unique paths and public byte-exact readback', async () => {
      for (const folder of ['events', 'classes']) {
        const uploaded = await upload(); // Replacements never overwrite previous files.
        assert.equal(uploaded.status, 201);
        const response = await upload(png, admin, folder); assert.equal(response.status, 201);
        const { imageUrl } = await response.json();
        assert.match(imageUrl, new RegExp(`^https://dycdenver.org/images/uploads/${folder}/[a-f0-9-]{36}\\.png$`));
        const url = new URL(imageUrl); const image = await request(url.pathname);
        assert.equal(image.status, 200); assert.equal(image.headers.get('content-type'), 'image/png');
        assert.equal(image.headers.get('x-content-type-options'), 'nosniff'); assert.match(image.headers.get('cache-control'), /immutable/);
        assert.deepEqual(Buffer.from(await image.arrayBuffer()), png);
        const head = await request(url.pathname, { method: 'HEAD' }); assert.equal(head.status, 200); assert.equal((await head.arrayBuffer()).byteLength, 0);
        assert.equal((await request(url.pathname, { headers: { 'If-None-Match': image.headers.get('etag') } })).status, 304);
        if (folder === 'events') eventImage = imageUrl; else classImage = imageUrl;
      }
      assert.equal((await request('/images/uploads/events/not-a-file.png')).status, 404);
      assert.equal((await request('/images/uploads/events/00000000-0000-0000-0000-000000000000.png')).status, 404);
    });
    await t.test('event save, class master and generated sessions retain their image URLs', async () => {
      await post({ operation: 'save_event', data: { title: 'Uploaded event', type: 'event', date: '2027-01-20T19:00:00.000Z', imageUrl: eventImage } }, admin);
      const startDate = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      const result = await post({ operation: 'save_series', data: { title: 'Uploaded class', type: 'class', startDate, startTime: '12:00', durationMinutes: 60, weekdays: [String(new Date(`${startDate}T12:00:00Z`).getUTCDay())], weekInterval: 1, imageUrl: classImage } }, admin);
      const events = (await post({ operation: 'list_events' }, admin)).items;
      assert.equal(events.find(event => event.title === 'Uploaded event').imageUrl, eventImage);
      assert.ok(events.some(event => event.seriesId === result.id));
      assert.ok(events.filter(event => event.seriesId === result.id).every(event => event.imageUrl === classImage));
      const series = (await post({ operation: 'list_series' }, admin)).items; assert.equal(series.find(item => item.id === result.id).imageUrl, classImage);
      const html = await (await request('/events')).text(); assert.ok(html.includes(eventImage)); assert.ok(html.includes(classImage));
      const event = events.find(item => item.title === 'Uploaded event');
      await post({ operation: 'save_event', id: event.id, data: { ...event, imageUrl: '' } }, admin);
      assert.equal((await post({ operation: 'list_events' }, admin)).items.find(item => item.id === event.id).imageUrl, '');
    });
    await t.test('unavailable storage gives a clear retryable response', async () => {
      const response = await upload(png, admin, 'events', 'image/png', {}, { ...env, IMAGES: undefined });
      assert.equal(response.status, 503); assert.match((await response.json()).error, /storage is unavailable/);
    });
  } finally { sqlite.close(); }
});
