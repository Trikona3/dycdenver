import type { Route } from './+types/calendar';
import { seo } from '@/lib/seo';
import { listPublicEvents } from '@/lib/events.server';
import { EventLoadError } from '@/components/events/event-load-error';
import { EventCalendar } from '@/components/events/event-calendar';

export function meta({ matches, location }: Route.MetaArgs) {
  return seo({ matches, location }, {
    title: 'Calendar | Om Yoga Denver',
    description: 'Explore the Om Yoga Denver calendar of classes, chanting, yoga and community events. All times are shown in Denver time.',
  });
}

export async function loader({ request }: Route.LoaderArgs) {
  try {
    return { events: await listPublicEvents(request), today: new Date().toISOString() };
  } catch {
    throw new Response('The calendar is temporarily unavailable.', { status: 503 });
  }
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <EventLoadError error={error} />;
}

export default function CalendarPage({ loaderData }: Route.ComponentProps) {
  return <EventCalendar events={loaderData.events} today={loaderData.today} />;
}
