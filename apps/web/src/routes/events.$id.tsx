import type { Route } from './+types/events.$id';
import { seo } from '@/lib/seo';
import { DatabaseError as ClientResponseError } from '@/lib/database.server';
import { pocketbasePublic } from '@/lib/pocketbase-public.server';
import type { EventItem } from '@/lib/events';
import { EventDetail } from '@/components/events/event-detail';
import { EventLoadError } from '@/components/events/event-load-error';
import { getJanuaryGitaParayanamEvents } from '@/lib/events';

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
  const ev = loaderData?.event;
  if (!ev) {
    return seo({ matches, location }, {
      title: 'Event not found',
      description: 'This event is no longer available.',
      noindex: true,
    });
  }
  return seo({ matches, location }, {
    title: `${ev.title} | Om Yoga Denver`,
    description: ev.summary || (ev.description || '').slice(0, 150) || 'Event with Om Yoga Denver.',
    image: ev.imageUrl || undefined,
  });
}

export async function loader({ request, params }: Route.LoaderArgs) {
  try {
    const pb = pocketbasePublic(request);
    const { whatsappUrl: _privateInvite, ...event } = await pb.getRecord<EventItem>('events', params.id);
    const relatedEvents = event.title.startsWith('Srimad Bhagavad Gita Parayanam')
      ? await pb.listRecords<EventItem>('events', {
          perPage: 500,
          sort: 'date',
          filter: pb.filter('title ~ {:title}', { title: 'Srimad Bhagavad Gita Parayanam' }),
        })
      : null;
    const events = relatedEvents
      ? getJanuaryGitaParayanamEvents(relatedEvents.items.filter(item => !item.cancelled).map(({ whatsappUrl: _invite, ...item }) => item))
      : [];
    return { event, events };
  } catch (error) {
    if (error instanceof ClientResponseError && error.status === 404) {
      throw new Response('Event not found.', { status: 404 });
    }
    throw new Response('Event details are temporarily unavailable.', { status: 503 });
  }
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <EventLoadError error={error} />;
}

export default function EventRoute({ loaderData }: Route.ComponentProps) {
  return <EventDetail event={loaderData.event} events={loaderData.events} />;
}
