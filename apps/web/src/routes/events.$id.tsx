import type { Route } from './+types/events.$id';
import { seo } from '@/lib/seo';
import { ClientResponseError } from 'pocketbase';
import { pocketbasePublic } from '@/lib/pocketbase-public.server';
import type { EventItem } from '@/lib/events';
import { EventDetail } from '@/components/events/event-detail';
import { EventLoadError } from '@/components/events/event-load-error';

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
  const ev = loaderData?.event as EventItem | undefined;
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
    const event = await pocketbasePublic(request).getRecord<EventItem>('events', params.id);
    return { event };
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
  return <EventDetail event={loaderData.event} />;
}
