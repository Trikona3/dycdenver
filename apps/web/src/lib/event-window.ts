import type { EventItem } from './events';
import { calendarDateLabel, denverDateKey, shiftMonth } from './calendar.ts';

export type EventWindow = 'all' | 'month' | 'week';
const addDays = (key: string, days: number) => new Date(Date.parse(`${key}T12:00:00Z`) + days * 86400000).toISOString().slice(0, 10);

export function eventWindowBounds(mode: Exclude<EventWindow, 'all'>, anchor: string): { start: string; end: string; label: string } {
  if (mode === 'month') {
    const start = `${anchor.slice(0, 7)}-01`;
    return { start, end: addDays(`${shiftMonth(anchor.slice(0, 7), 1)}-01`, -1), label: calendarDateLabel(start, { month: 'long', year: 'numeric' }) };
  }
  const start = addDays(anchor, -new Date(`${anchor}T12:00:00Z`).getUTCDay());
  const end = addDays(start, 6);
  return { start, end, label: `${calendarDateLabel(start, { month: 'short', day: 'numeric' })} – ${calendarDateLabel(end, { month: 'short', day: 'numeric', year: 'numeric' })}` };
}

export function shiftEventWindow(mode: Exclude<EventWindow, 'all'>, anchor: string, direction: number): string {
  return mode === 'month' ? `${shiftMonth(anchor.slice(0, 7), direction)}-01` : addDays(anchor, direction * 7);
}

export function inEventWindow(event: Pick<EventItem, 'date' | 'endDate'>, mode: EventWindow, anchor: string): boolean {
  if (mode === 'all') return true;
  const { start, end } = eventWindowBounds(mode, anchor);
  const first = denverDateKey(event.date);
  const last = event.endDate && new Date(event.endDate) > new Date(event.date)
    ? denverDateKey(new Date(new Date(event.endDate).getTime() - 1)) : first;
  return first <= end && last >= start;
}
