import type { EventItem, EventType } from './events';

export type ClassSeries = {
  id: string; title: string; type: EventType; summary: string; description: string;
  location: string; locationUrl: string; imageUrl: string; capacity: number;
  startDate: string; startTime: string; durationMinutes: number;
  weekdays: string[]; weekInterval: number; untilDate: string; excludedDates: string[];
  active: boolean; whatsappUrl?: string;
};

const denver = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Denver', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
const dayMs = 86400000;
export const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function parts(date: Date) {
  return Object.fromEntries(denver.formatToParts(date).filter(part => part.type !== 'literal').map(part => [part.type, part.value]));
}

export function denverDay(date = new Date()): string {
  const p = parts(date);
  return `${p.year}-${p.month}-${p.day}`;
}
export function denverClock(date: Date): string { const p = parts(date); return `${p.hour}:${p.minute}`; }

export function threeMonthHorizon(now = new Date()): string {
  const [year, month, day] = denverDay(now).split('-').map(Number);
  const last = new Date(Date.UTC(year, month + 3, 0)).getUTCDate();
  return new Date(Date.UTC(year, month + 2, Math.min(day, last))).toISOString().slice(0, 10);
}

/** Resolve a Denver wall-clock time using IANA offsets, including DST changes. */
export function denverInstant(day: string, time: string): string {
  const [year, month, date] = day.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  const wall = Date.UTC(year, month - 1, date, hour, minute);
  const candidates: number[] = [];
  for (const shift of [-dayMs, 0, dayMs]) {
    const reference = wall + shift;
    const p = parts(new Date(reference));
    const offset = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - reference;
    const candidate = wall - offset;
    const actual = parts(new Date(candidate));
    if (`${actual.year}-${actual.month}-${actual.day}` === day && `${actual.hour}:${actual.minute}` === time) candidates.push(candidate);
  }
  if (!candidates.length) throw new Error(`${day} at ${time} does not exist in Denver because the clocks change. Choose another time or skip this date.`);
  return new Date(Math.min(...candidates)).toISOString();
}

/** Describe only the recurrence configured on the class master. */
export function seriesRecurrence(series: Pick<ClassSeries, 'weekdays' | 'weekInterval'>): string {
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const days = [...new Set(series.weekdays)].filter(day => /^[0-6]$/.test(day)).sort().map(day => names[Number(day)]);
  if (!days.length || !Number.isInteger(series.weekInterval) || series.weekInterval < 1) return '';
  const weekdays = new Intl.ListFormat('en-US', { style: 'long', type: 'conjunction' }).format(days);
  if (series.weekInterval === 1) return 'Repeats every ' + weekdays;
  if (series.weekInterval === 2) return 'Repeats every other ' + weekdays;
  return 'Repeats every ' + series.weekInterval + ' weeks on ' + weekdays;
}

export function seriesSchedule(series: ClassSeries): string {
  const days = [...series.weekdays].sort().map(day => weekdayNames[Number(day)]).join(', ');
  const [hour, minute] = series.startTime.split(':').map(Number);
  return `${series.weekInterval === 2 ? 'Every other week' : 'Weekly'} · ${days} · ${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'} Denver time`;
}

export type PlannedSession = Pick<EventItem, 'date' | 'endDate' | 'occurrenceDate'>;
export function planSessions(series: ClassSeries, now = new Date()): PlannedSession[] {
  if (!series.active) return [];
  const start = new Date(`${series.startDate}T00:00:00Z`);
  const anchorSunday = start.getTime() - start.getUTCDay() * dayMs;
  const from = [series.startDate, denverDay(now)].sort().at(-1)!;
  const until = [threeMonthHorizon(now), ...(series.untilDate ? [series.untilDate] : [])].sort()[0];
  const skipped = new Set(series.excludedDates || []);
  const sessions: PlannedSession[] = [];
  for (let time = new Date(`${from}T00:00:00Z`).getTime(); time <= new Date(`${until}T00:00:00Z`).getTime(); time += dayMs) {
    const day = new Date(time).toISOString().slice(0, 10);
    const weekday = String(new Date(time).getUTCDay());
    const week = Math.floor((time - anchorSunday) / (7 * dayMs));
    if (!series.weekdays.includes(weekday) || week % series.weekInterval || skipped.has(day)) continue;
    const date = denverInstant(day, series.startTime);
    if (new Date(date).getTime() < now.getTime()) continue;
    sessions.push({ occurrenceDate: day, date, endDate: new Date(new Date(date).getTime() + series.durationMinutes * 60000).toISOString() });
  }
  return sessions;
}

export function safeWhatsappUrl(value: unknown): string {
  if (typeof value !== 'string' || !value) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'chat.whatsapp.com' && !url.username && !url.password && /^\/[A-Za-z0-9]+\/?$/.test(url.pathname) ? url.href : '';
  } catch { return ''; }
}
