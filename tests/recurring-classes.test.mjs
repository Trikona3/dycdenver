import test from 'node:test';
import assert from 'node:assert/strict';
import { denverClock, denverDay, denverInstant, planSessions, safeWhatsappUrl, seriesRecurrence, threeMonthHorizon } from '../apps/web/src/lib/recurring-classes.ts';
import { classSeriesSchema, eventEditSchema } from '../apps/web/src/lib/class-validation.ts';
import { createSubmissionSchema } from '../apps/web/src/lib/submission-validation.ts';
import { buildMemberClasses, memberSeriesIds } from '../apps/web/src/lib/member-events.ts';

const series = { id: 'class0000000001', title: 'Free Gita class', type: 'class', startDate: '2027-01-02', startTime: '16:30', durationMinutes: 60, weekdays: ['6'], weekInterval: 1, untilDate: '', excludedDates: ['2027-01-16'], active: true, whatsappUrl: 'https://chat.whatsapp.com/ExampleInvite' };
const now = new Date('2026-12-30T19:00:00Z');

test('weekly dates use the specified weekday, start time and duration, omitting holidays', () => {
  const sessions = planSessions(series, now);
  assert.equal(sessions[0].occurrenceDate, '2027-01-02');
  assert.equal(sessions.at(-1).occurrenceDate, '2027-03-27');
  assert.equal(sessions.length, 12);
  assert.ok(!sessions.some(item => item.occurrenceDate === '2027-01-16'));
  for (const session of sessions) {
    assert.equal(new Date(`${session.occurrenceDate}T12:00:00Z`).getUTCDay(), 6);
    assert.equal(denverClock(new Date(session.date)), '16:30');
    assert.equal(new Date(session.endDate) - new Date(session.date), 3600000);
  }
  assert.ok(!planSessions(series, new Date('2027-01-10T19:00:00Z')).some(item => item.occurrenceDate === '2027-01-16'), 'Extending a schedule must retain holidays');
});

test('multiple weekdays and alternate weeks stay anchored to the original week', () => {
  const item = { ...series, startDate: '2027-01-04', weekdays: ['1', '3'], weekInterval: 2, untilDate: '2027-01-25', excludedDates: [] };
  assert.deepEqual(planSessions(item, now).map(item => item.occurrenceDate), ['2027-01-04', '2027-01-06', '2027-01-18', '2027-01-20']);
  assert.deepEqual(planSessions(item, new Date('2027-01-11T00:00:00Z')).map(item => item.occurrenceDate), ['2027-01-18', '2027-01-20']);
  assert.deepEqual(planSessions({ ...item, active: false }, now), []);
});

test('rolling horizon clamps month ends and excludes sessions that have started', () => {
  assert.equal(threeMonthHorizon(new Date('2027-01-31T19:00:00Z')), '2027-04-30');
  assert.equal(threeMonthHorizon(new Date('2027-11-30T19:00:00Z')), '2028-02-29');
  assert.equal(planSessions(series, new Date('2027-01-03T00:00:00Z'))[0].occurrenceDate, '2027-01-09');
  assert.deepEqual(planSessions({ ...series, startDate: '2027-05-01' }, now), []);
});

test('Denver wall time stays fixed through both daylight-saving transitions', () => {
  assert.equal(denverInstant('2027-03-07', '18:00'), '2027-03-08T01:00:00.000Z');
  assert.equal(denverInstant('2027-03-14', '18:00'), '2027-03-15T00:00:00.000Z');
  assert.equal(denverInstant('2027-11-07', '18:00'), '2027-11-08T01:00:00.000Z');
  assert.equal(denverDay(new Date('2027-01-02T02:00:00Z')), '2027-01-01');
  assert.throws(() => denverInstant('2027-03-14', '02:30'), /does not exist in Denver/);
  assert.equal(denverInstant('2027-11-07', '01:30'), '2027-11-07T07:30:00.000Z');
  assert.ok(planSessions({ ...series, weekdays: ['0'], startTime: '02:30', excludedDates: ['2027-03-14'] }, now).length);
});

test('class admin validation rejects invalid schedules and untrusted group links', () => {
  assert.equal(classSeriesSchema.safeParse(series).success, true);
  for (const invalid of [{ weekdays: [] }, { weekdays: ['6', '6'] }, { startTime: '24:00' }, { untilDate: '2026-12-01' }, { weekInterval: 0 }, { excludedDates: ['2027-02-30'] }, { whatsappUrl: 'https://example.org/group' }]) {
    assert.equal(classSeriesSchema.safeParse({ ...series, ...invalid }).success, false);
  }
  assert.equal(eventEditSchema.safeParse({ title: 'Class', type: 'class', date: '2027-01-01T01:00:00Z', endDate: '2027-01-01T01:00:00.100Z' }).success, true);
  for (const link of ['javascript:alert(1)', 'http://chat.whatsapp.com/Invite', 'https://chat.whatsapp.com.evil.org/Invite', 'https://me@chat.whatsapp.com/Invite', 'https://chat.whatsapp.com/']) assert.equal(safeWhatsappUrl(link), '');
});

test('joining a class needs no event selection or phone, while sessions require an event', () => {
  const schema = createSubmissionSchema(['Gita']);
  const input = { type: 'registration', name: 'Meera', email: 'meera@example.org', turnstileToken: 'offline', registrationKind: 'series', seriesId: series.id };
  assert.deepEqual(schema.parse(input).event, []);
  assert.equal(schema.parse(input).phone, '');
  assert.equal(schema.safeParse({ ...input, seriesId: undefined }).success, false);
  assert.equal(schema.safeParse({ ...input, event: ['event0000000001'] }).success, false);
  assert.equal(schema.safeParse({ ...input, registrationKind: 'session' }).success, false);
});

test('member class cards use owned registrations only, deduplicate, skip cancellations and strip private fields', () => {
  const member = { id: 'member000000001', email: 'meera@example.org', verified: false };
  const owned = { accountId: member.id, event: [], registrationKind: 'series', seriesId: series.id, created: now.toISOString() };
  const records = [owned, owned, { ...owned, seriesId: 'class0000000002', accountId: 'other0000000001' }];
  assert.deepEqual(memberSeriesIds(records, member), [series.id]);
  const sessions = [{ id: 'event0000000001', seriesId: series.id, date: '2027-01-02T23:30:00Z', cancelled: true }, { id: 'event0000000002', seriesId: series.id, date: '2027-01-09T23:30:00Z', location: 'Temple', privateField: 'secret' }];
  const result = buildMemberClasses(records, [series, { ...series, id: 'class0000000002' }], sessions, member, now);
  assert.equal(result.length, 1);
  assert.equal(result[0].nextSession.id, 'event0000000002');
  assert.equal(result[0].whatsappUrl, series.whatsappUrl);
  assert.ok(!JSON.stringify(result).includes('secret'));
  assert.equal(buildMemberClasses(records, [{ ...series, active: false }], sessions, member, now)[0].nextSession, null);
});

test('class card recurrence follows saved weekdays and interval rather than the next occurrence date', () => {
  assert.equal(seriesRecurrence(series), 'Repeats every Saturday');
  assert.equal(seriesRecurrence({ ...series, weekdays: ['3', '1'], weekInterval: 2 }), 'Repeats every other Monday and Wednesday');
  assert.equal(seriesRecurrence({ ...series, weekdays: ['0', '6'], weekInterval: 3 }), 'Repeats every 3 weeks on Sunday and Saturday');
  assert.equal(seriesRecurrence({ ...series, weekdays: [] }), '');
});
