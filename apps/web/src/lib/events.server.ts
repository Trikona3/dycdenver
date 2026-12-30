import type { EventItem } from './events';
import { pocketbasePublic } from './pocketbase-public.server';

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
  return events;
}
