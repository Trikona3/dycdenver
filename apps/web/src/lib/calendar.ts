import type { EventItem } from './events';

/** ISO calendar date in Denver, independent of the visitor's device timezone. */
export function denverDateKey(value: string | Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Denver', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date(value));
  const fields = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${fields.year}-${fields.month}-${fields.day}`;
}

export function monthCells(month: string): (string | null)[] {
  const [year, number] = month.split('-').map(Number);
  const offset = new Date(Date.UTC(year, number - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= days; day++) cells.push(`${month}-${String(day).padStart(2, '0')}`);
  while (cells.length % 7) cells.push(null);
  return cells;
}

export function shiftMonth(month: string, offset: number): string {
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 + offset, 1)).toISOString().slice(0, 7);
}

export function calendarDateLabel(key: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(`${key}T12:00:00Z`).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
}

/** Include every Denver date touched by an event; midnight end dates are exclusive. */
export function eventOnDate(event: Pick<EventItem, 'date' | 'endDate'>, key: string): boolean {
  const start = denverDateKey(event.date);
  const end = event.endDate && new Date(event.endDate) > new Date(event.date)
    ? denverDateKey(new Date(new Date(event.endDate).getTime() - 1)) : start;
  return key >= start && key <= end;
}
