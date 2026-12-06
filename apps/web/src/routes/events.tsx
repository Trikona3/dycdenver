import type { Route } from './+types/events';
import { seo } from '@/lib/seo';
import pb from '@/lib/pocketbase-client';
import type { EventItem } from '@/lib/events';
import { EventsPage } from '@/components/events/events-page';

export function meta({ matches, location }: Route.MetaArgs) {
  return seo({ matches, location }, {
    title: 'Events, Classes & Announcements | Datta Yoga Centre Denver',
    description:
      'Upcoming events, classes and announcements at Datta Yoga Centre Denver. Register your place, ask a question, and share with friends.',
  });
}

export async function clientLoader() {
  try {
    const records = await pb.collection('events').getFullList({ sort: 'date' });
    return { events: records as unknown as EventItem[] };
  } catch {
    return { events: [] as EventItem[] };
  }
}
clientLoader.hydrate = true as const;

export function HydrateFallback() {
  return (
    <div className="section-rail" style={{ paddingTop: 80 }}>
      <p style={{ color: 'var(--subtle)' }}>Loading events…</p>
    </div>
  );
}

export default function EventsRoute({ loaderData }: Route.ComponentProps) {
  return <EventsPage events={loaderData.events} />;
}
