import type { EventItem } from './events';
import { pocketbasePublic } from './pocketbase-public.server';
import { seriesRecurrence, type ClassSeries } from './recurring-classes';
import { DatabaseError } from './database.server';

export async function listPublicEvents(request: Request): Promise<EventItem[]> {
  const pb = pocketbasePublic(request);
  const events: EventItem[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await pb.listRecords<EventItem>('events', { page, perPage: 500, sort: 'date' });
    events.push(...result.items.filter(event => !event.cancelled).map(({ whatsappUrl: _privateInvite, ...event }) => event));
    totalPages = result.totalPages;
    page += 1;
  } while (page <= totalPages);
  const seriesIds = [...new Set(events.map(event => event.seriesId).filter((id): id is string => Boolean(id)))];
  const labels = new Map(await Promise.all(seriesIds.map(async id => {
    try {
      const series = await pb.getRecord<ClassSeries>('class_series', id);
      return [id, seriesRecurrence(series)] as const;
    } catch (error) {
      if (error instanceof DatabaseError && error.status === 404) return [id, ''] as const;
      throw error;
    }
  })));
  return events.map(event => ({ ...event, recurrenceLabel: event.seriesId ? labels.get(event.seriesId) : undefined }));
}
