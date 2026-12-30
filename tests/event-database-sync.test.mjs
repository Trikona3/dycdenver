import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSyncPlan } from '../apps/pocketbase/scripts/sync-events.mjs';

function event(overrides = {}) {
  return {
    id: 'source-id',
    title: 'Datta Kriya Yoga',
    type: 'class',
    summary: '',
    description: '',
    date: '2027-01-16 16:00:00.000Z',
    endDate: '2027-01-16 17:00:00.000Z',
    location: 'In person — Highlands Ranch',
    locationUrl: '',
    imageUrl: '',
    capacity: 0,
    ...overrides,
  };
}

test('matches events across databases and plans only changed fields', () => {
  const source = event();
  const target = event({ id: 'production-id', location: 'In person — venue to be confirmed' });

  const plan = buildSyncPlan([source], [target]);

  assert.equal(plan.actions.length, 1);
  assert.equal(plan.actions[0].operation, 'update');
  assert.equal(plan.actions[0].targetId, 'production-id');
  assert.deepEqual(plan.actions[0].changes, [{
    field: 'location',
    from: 'In person — venue to be confirmed',
    to: 'In person — Highlands Ranch',
  }]);
});

test('plans missing source events and leaves target-only events untouched', () => {
  const source = event();
  const targetOnly = event({ id: 'target-only', title: 'Target-only event', type: 'event' });

  const plan = buildSyncPlan([source], [targetOnly]);

  assert.equal(plan.actions.length, 1);
  assert.equal(plan.actions[0].operation, 'create');
  assert.equal(plan.actions[0].payload.title, source.title);
  assert.equal(plan.actions[0].payload.id, undefined);
  assert.deepEqual(plan.targetOnly, [{ title: targetOnly.title, date: '2027-01-16T16:00:00.000Z' }]);
});

test('treats equivalent PocketBase date formats as the same event', () => {
  const source = event({ date: '2027-01-16T16:00:00.000Z', endDate: '2027-01-16T17:00:00.000Z' });
  const target = event({ id: 'production-id' });

  assert.deepEqual(buildSyncPlan([source], [target]), { actions: [], targetOnly: [] });
});

test('rejects duplicate event identities rather than guessing', () => {
  assert.throws(
    () => buildSyncPlan([event(), event({ id: 'another-id' })], []),
    /Duplicate event identity in source/,
  );
});
