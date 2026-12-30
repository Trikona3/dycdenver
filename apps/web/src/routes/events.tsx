import type { Route } from './+types/events';
import { seo } from '@/lib/seo';
import { listPublicEvents } from '@/lib/events.server';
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
    return { events: await listPublicEvents(request) };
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
