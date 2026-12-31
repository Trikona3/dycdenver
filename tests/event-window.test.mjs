import test from 'node:test';
import assert from 'node:assert/strict';
import { eventWindowBounds, shiftEventWindow, inEventWindow } from '../apps/web/src/lib/event-window.ts';

test('event month browsing includes Denver evenings and handles year and leap boundaries', () => {
  assert.deepEqual(eventWindowBounds('month', '2028-02-18'), { start: '2028-02-01', end: '2028-02-29', label: 'February 2028' });
  assert.equal(shiftEventWindow('month', '2026-12-31', 1), '2027-01-01');
  assert.equal(shiftEventWindow('month', '2027-01-01', -1), '2026-12-01');
  assert.equal(inEventWindow({ date: '2027-02-01T02:00:00Z', endDate: '' }, 'month', '2027-01-01'), true);
  assert.equal(inEventWindow({ date: '2027-02-01T07:00:00Z', endDate: '' }, 'month', '2027-01-01'), false);
});
test('week browsing uses Sunday through Saturday dates across Denver DST transitions', () => {
  const week = eventWindowBounds('week', '2027-03-17');
  assert.equal(week.start, '2027-03-14'); assert.equal(week.end, '2027-03-20');
  assert.equal(shiftEventWindow('week', '2027-03-14', 1), '2027-03-21');
  assert.equal(inEventWindow({ date: '2027-03-21T05:59:00Z', endDate: '' }, 'week', '2027-03-17'), true);
  assert.equal(inEventWindow({ date: '2027-03-21T06:00:00Z', endDate: '' }, 'week', '2027-03-17'), false);
});
test('overlapping events appear in the chosen window; midnight ends are exclusive', () => {
  assert.equal(inEventWindow({ date: '2027-01-31T18:00:00Z', endDate: '2027-02-02T07:00:00Z' }, 'month', '2027-02-01'), true);
  assert.equal(inEventWindow({ date: '2027-01-31T18:00:00Z', endDate: '2027-02-01T07:00:00Z' }, 'month', '2027-02-01'), false);
  assert.equal(inEventWindow({ date: '2027-01-31T18:00:00Z', endDate: '' }, 'all', '2027-02-01'), true);
});
