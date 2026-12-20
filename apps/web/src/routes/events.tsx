import type { Route } from './+types/events';
import { seo } from '@/lib/seo';
import { pocketbasePublic } from '@/lib/pocketbase-public.server';
import type { EventItem } from '@/lib/events';
import { EventsPage } from '@/components/events/events-page';
import { EventLoadError } from '@/components/events/event-load-error';

export function meta({ matches, location }: Route.MetaArgs) {
  return seo({ matches, location }, {
    title: 'Events, Classes & Announcements | Om Yoga Denver',
    description:
      'Upcoming events, classes and announcements with Om Yoga Denver. Register your place, ask a question, and share with friends.',
  });
}

export async function loader({ request }: Route.LoaderArgs) {
  try {
    const pb = pocketbasePublic(request);
    const events: EventItem[] = [];
    let page = 1;
    let totalPages = 1;
    do {
      const result = await pb.listRecords<EventItem>('events', { page, perPage: 500, sort: 'date' });
      events.push(...result.items);
      totalPages = result.totalPages;
      page += 1;
    } while (page <= totalPages);
    return { events };
  } catch {
    throw new Response('Events are temporarily unavailable.', { status: 503 });
  }
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <EventLoadError error={error} />;
}

export default function EventsRoute({ loaderData }: Route.ComponentProps) {
  return <EventsPage events={loaderData.events} />;
}
