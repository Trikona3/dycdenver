import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { registrationBelongsToMember, memberEventIds, buildMemberEvents } from '../apps/web/src/lib/member-events.ts';
import { readMemberRegistrations } from '../apps/web/src/lib/member-registration-store.server.ts';
import { isPast } from '../apps/web/src/lib/events.ts';

const member = { id: 'member000000001', email: 'meera@example.org', verified: false };
const first = 'event0000000001';
const second = 'event0000000002';
const third = 'event0000000003';
const owned = { accountId: member.id, email: 'guest@example.org', event: [first, second], created: '2026-12-30T10:00:00Z' };
const guest = { email: 'MEERA@example.org', event: third, created: '2026-12-20T10:00:00Z' };
const another = { accountId: 'other0000000001', email: member.email, event: third, created: '2026-12-20T10:00:00Z' };

test('account ownership does not depend on an unverified or changed email address', () => {
  assert.equal(registrationBelongsToMember(owned, member), true);
  assert.equal(registrationBelongsToMember(owned, { ...member, email: 'new@example.org' }), true);
  assert.equal(registrationBelongsToMember(guest, member), false);
  assert.equal(registrationBelongsToMember(another, { ...member, verified: true }), false);
});

test('only verified email ownership links guest history, with an exact case-insensitive match', () => {
  assert.equal(registrationBelongsToMember(guest, { ...member, verified: true }), true);
  assert.equal(registrationBelongsToMember({ ...guest, email: 'other-meera@example.org' }, { ...member, verified: true }), false);
  assert.equal(registrationBelongsToMember({ ...guest, email: '' }, { ...member, email: '', verified: true }), false);
});

test('history handles one or multiple event IDs, removes duplicate registrations and excludes other accounts', () => {
  const records = [owned, { ...owned, event: first, created: '2026-12-29T10:00:00Z' }, guest, another];
  assert.deepEqual(memberEventIds(records, member), [first, second]);
  assert.deepEqual(memberEventIds(records, { ...member, verified: true }), [first, second, third]);
  const events = [
    { id: first, title: 'January recitation', date: '2027-01-02T02:00:00Z', endDate: '', location: 'Temple', type: 'event' },
    { id: second, title: 'Past event', date: '2026-12-01T02:00:00Z', endDate: '', location: 'Online', type: 'class' },
    { id: third, title: 'Private guest history', date: '2027-01-03T02:00:00Z', endDate: '', location: '', type: 'event' },
  ];
  const result = buildMemberEvents(records, events, member);
  assert.deepEqual(result.map(event => event.id), [second, first]);
  assert.equal(result.find(event => event.id === first).registeredAt, '2026-12-29T10:00:00Z');
  const now = new Date('2026-12-30T18:00:00Z');
  assert.deepEqual(result.filter(event => !isPast(event, now)).map(event => event.id), [first]);
  assert.deepEqual(result.filter(event => isPast(event, now)).map(event => event.id), [second]);
  for (const event of result) {
    assert.deepEqual(Object.keys(event).sort(), ['id', 'title', 'date', 'endDate', 'location', 'type', 'registeredAt'].sort());
  }
});

test('Cloudflare database filtering excludes other members, unverified guest matches and other submission types', async () => {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('CREATE TABLE submissions (collection TEXT, payload TEXT, created TEXT)');
  const insert = sqlite.prepare('INSERT INTO submissions VALUES (?, ?, ?)');
  for (const record of [owned, guest, another]) insert.run('registrations', JSON.stringify(record), record.created);
  insert.run('enquiries', JSON.stringify({ ...owned, event: third }), owned.created);
  const db = { prepare(sql) { return { bind(...args) { return { all: async () => ({ results: sqlite.prepare(sql).all(...args) }) }; } }; } };
  try {
    assert.deepEqual(await readMemberRegistrations(db, member), [owned]);
    assert.deepEqual(await readMemberRegistrations(db, { ...member, verified: true }), [owned, guest]);
    assert.deepEqual(await readMemberRegistrations(db, { ...member, id: 'no-account', email: 'unknown@example.org', verified: true }), []);
  } finally { sqlite.close(); }
});
