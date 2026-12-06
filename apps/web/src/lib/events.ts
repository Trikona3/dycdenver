export type EventType = 'event' | 'class' | 'announcement';

export type EventItem = {
  id: string;
  title: string;
  type: EventType;
  summary: string;
  description: string;
  date: string;
  endDate: string;
  location: string;
  locationUrl: string;
  imageUrl: string;
  capacity: number;
  created: string;
  updated: string;
};

/** Denver-local display date. Safe in client-only (clientLoader.hydrate) routes. */
export function formatEventDate(dateStr: string): string {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'America/Denver',
  });
}

/** Denver-local display time. Safe in client-only (clientLoader.hydrate) routes. */
export function formatEventTime(dateStr: string): string {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/Denver',
  });
}

/** An event is past once its end (or start, if no end) is before now. */
export function isPast(event: { date: string; endDate?: string }, now = new Date()): boolean {
  const end = event.endDate || event.date;
  return new Date(end) < now;
}
