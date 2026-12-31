import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import vm from 'node:vm';

function load(file, bindings, exposed) {
  const code = stripTypeScriptTypes(readFileSync(file, 'utf8')).replace(/^import .*;\r?\n/gm, '').replace(/^export default .*;\r?$/gm, '').replace(/^export \{.*\};?\r?$/gm, '').replace(/^export /gm, '');
  const context = vm.createContext(bindings);
  vm.runInContext(code + '\nglobalThis.api = {' + exposed + '};', context);
  return context;
}
function authClient(refresh) {
  const store = { token: 'pre-cutover-token', isValid: true, record: { id: 'admin0000000001', role: 'admin', collectionName: 'users' }, clear() { this.token = ''; this.record = null; this.isValid = false; } };
  const client = { authStore: store, collection: () => ({ authRefresh: refresh }) };
  const context = load('apps/web/src/lib/pocketbase-client.ts', { PocketBase: function () { return client; }, window: {} }, 'pocketbaseClient, authReady');
  return { ...context.api, store };
}
test('protected route waits for browser refresh and rejects an obsolete saved session', async () => {
  let rejectRefresh;
  const client = authClient(() => new Promise((resolve, reject) => { rejectRefresh = reject; }));
  const guard = load('apps/web/src/lib/require-auth.ts', { pb: client.pocketbaseClient, authReady: client.authReady, redirect: location => new Response(null, { status: 302, headers: { Location: location } }) }, 'requireAuth').api;
  let settled = false;
  const check = guard.requireAuth().finally(() => { settled = true; });
  await Promise.resolve(); assert.equal(settled, false, 'A cached role must not bypass session refresh');
  rejectRefresh({ status: 401 });
  await assert.rejects(check, error => error.status === 302 && error.headers.get('Location') === '/login');
  assert.equal(client.store.token, '');
});
test('a temporary refresh failure preserves the saved session rather than signing the user out', async () => {
  const client = authClient(() => Promise.reject({ status: 503 }));
  await client.authReady;
  assert.equal(client.store.token, 'pre-cutover-token');
});
test('admin list rejects invalid sessions and returns to sign-in instead of an empty result', async () => {
  const locations = [];
  const pb = { authStore: { token: 'obsolete', clear() { this.token = ''; } } };
  const { adminRequest } = load('apps/web/src/lib/admin-request.ts', { pb, fetch: async () => Response.json({ error: 'Please sign in again.' }, { status: 401 }), window: { location: { assign: value => locations.push(value) } } }, 'adminRequest').api;
  await assert.rejects(adminRequest({ operation: 'list_events' }), /Please sign in again/);
  assert.equal(pb.authStore.token, ''); assert.deepEqual(locations, ['/login']);
});
test('admin server failures remain errors and preserve the session', async () => {
  const pb = { authStore: { token: 'valid' } };
  const { adminRequest } = load('apps/web/src/lib/admin-request.ts', { pb, fetch: async () => Response.json({ error: 'Events could not load.' }, { status: 500 }) }, 'adminRequest').api;
  await assert.rejects(adminRequest({ operation: 'list_events' }), /Events could not load/);
  assert.equal(pb.authStore.token, 'valid');
});
