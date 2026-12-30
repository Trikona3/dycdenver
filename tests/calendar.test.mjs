import test from 'node:test';
import assert from 'node:assert/strict';
import { denverDateKey, monthCells, shiftMonth, eventOnDate } from '../apps/web/src/lib/calendar.ts';

test('Denver calendar dates retain evening events on the correct local day', () => {
  assert.equal(denverDateKey('2027-01-02T02:00:00Z'), '2027-01-01');
  assert.equal(denverDateKey('2027-01-17T00:30:00Z'), '2027-01-16');
  assert.equal(denverDateKey('2027-07-17T00:30:00Z'), '2027-07-16');
});

test('month cells align weekdays and handle leap years without fake dates', () => {
  const january = monthCells('2027-01');
  assert.equal(january.indexOf('2027-01-01'), 5);
  assert.equal(january.filter(Boolean).length, 31);
  assert.equal(january.length % 7, 0);
  assert.equal(monthCells('2028-02').filter(Boolean).length, 29);
  assert.equal(monthCells('2027-02').filter(Boolean).length, 28);
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2027-01', -1), '2026-12');
});

test('multi-day events cover local dates and exclude a midnight end date', () => {
  const event = { date: '2027-01-16T17:00:00Z', endDate: '2027-01-18T07:00:00Z' };
  assert.equal(eventOnDate(event, '2027-01-15'), false);
  assert.equal(eventOnDate(event, '2027-01-16'), true);
  assert.equal(eventOnDate(event, '2027-01-17'), true);
  assert.equal(eventOnDate(event, '2027-01-18'), false);
  assert.equal(eventOnDate({ date: event.date, endDate: '' }, '2027-01-16'), true);
});
