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
  seriesId?: string;
  recurrenceLabel?: string;
  occurrenceDate?: string;
  isException?: boolean;
  cancelled?: boolean;
  scheduleCancelled?: boolean;
  whatsappUrl?: string;
};

export function distinctClassEvents(events: EventItem[]): EventItem[] {
  const seen = new Set<string>();
  return events.filter(event => {
    if (!event.seriesId) return true;
    if (seen.has(event.seriesId)) return false;
    seen.add(event.seriesId); return true;
  });
}

/** Display dates consistently in Denver time on both server and client. */
export function formatEventDate(dateStr: string): string {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'America/Denver',
  });
}

/** Display times consistently in Denver time on both server and client. */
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

export function isJanuaryGitaParayanamEvent(event: EventItem): boolean {
  const sessionDates = new Set(['January 1, 2027', 'January 14, 2027']);
  return event.title.startsWith('Srimad Bhagavad Gita Parayanam') &&
    sessionDates.has(formatEventDate(event.date));
}

export function getJanuaryGitaParayanamEvents(events: EventItem[]): EventItem[] {
  return events
    .filter(isJanuaryGitaParayanamEvent)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

export function formatGitaRegistrationOption(event: EventItem): string {
  const chapters = event.title.match(/Chapters ([\d-]+)/)?.[1];
  return `${formatEventDate(event.date)}${chapters ? ` · Chapters ${chapters}` : ''}`;
}
