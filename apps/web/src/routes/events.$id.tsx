import type { Route } from './+types/events.$id';
import { seo } from '@/lib/seo';
import pb from '@/lib/pocketbase-client';
import type { EventItem } from '@/lib/events';
import { EventDetail } from '@/components/events/event-detail';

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
    title: `${ev.title} | Datta Yoga Centre Denver`,
    description: ev.summary || (ev.description || '').slice(0, 150) || 'Event at Datta Yoga Centre Denver.',
    image: ev.imageUrl || undefined,
  });
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  try {
    const event = (await pb.collection('events').getOne(params.id)) as unknown as EventItem;
    return { event };
  } catch {
    return { event: null as EventItem | null };
  }
}
clientLoader.hydrate = true as const;

export function HydrateFallback() {
  return (
    <div className="section-rail" style={{ paddingTop: 80 }}>
      <p style={{ color: 'var(--subtle)' }}>Loading event…</p>
    </div>
  );
}

export default function EventRoute({ loaderData }: Route.ComponentProps) {
  if (!loaderData.event) {
    return (
      <div className="section-rail" style={{ paddingTop: 80 }}>
        <h1 className="page-title">Event not found</h1>
        <p style={{ color: 'var(--subtle)', marginTop: 12 }}>
          This event may have been removed.{' '}
          <a href="/events" style={{ color: 'var(--clay)' }}>See all events</a>.
        </p>
      </div>
    );
  }
  return <EventDetail event={loaderData.event} />;
}
