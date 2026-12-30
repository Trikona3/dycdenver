import { Link } from 'react-router';
import { DatabaseError as ClientResponseError } from '@/lib/database.server';
import type { Route } from './+types/classes.$id';
import { seo } from '@/lib/seo';
import { pocketbasePublic } from '@/lib/pocketbase-public.server';
import { denverDay, seriesSchedule, type ClassSeries } from '@/lib/recurring-classes';
import { formatEventDate, formatEventTime, type EventItem } from '@/lib/events';
import { RegisterForm } from '@/components/events/register-form';
import { EventLoadError } from '@/components/events/event-load-error';

export async function loader({ request, params }: Route.LoaderArgs) {
  try {
    const pb = pocketbasePublic(request);
    const series = await pb.getRecord<ClassSeries>('class_series', params.id);
    const result = await pb.listRecords<EventItem>('events', { perPage: 200, sort: 'date', filter: pb.filter('seriesId = {:id} && cancelled = false && date >= {:now}', { id: series.id, now: new Date().toISOString() }) });
    // Invite links are deliberately absent from public HTML and loader data.
    const { whatsappUrl: _invite, ...publicSeries } = series;
    return { series: publicSeries, sessions: result.items.map(({ whatsappUrl: _privateInvite, ...event }) => event) };
  } catch (error) {
    if (error instanceof ClientResponseError && error.status === 404) throw new Response('Class not found.', { status: 404 });
    throw new Response('Class details are temporarily unavailable.', { status: 503 });
  }
}
export function meta({ matches, location, loaderData }: Route.MetaArgs) {
  return seo({ matches, location }, { title: `${loaderData?.series.title || 'Class'} | Om Yoga Denver`, description: loaderData?.series.summary || 'Free classes with Om Yoga Denver.' });
}
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) { return <EventLoadError error={error} />; }

export default function ClassPage({ loaderData: { series, sessions } }: Route.ComponentProps) {
  const available = series.active && (!series.untilDate || series.untilDate >= denverDay());
  return <main className="section-rail event-detail">
    <Link className="back-link" to="/events">All classes & events</Link>
    <header className="event-detail-head"><span className="eyebrow">FREE RECURRING CLASS</span><h1 className="page-title">{series.title}</h1><p className="class-schedule">{seriesSchedule(series)}</p><p>{series.location}</p><p className="free-note">All classes and programmes are free.</p></header>
    {series.imageUrl && <div className="event-detail-image"><img src={series.imageUrl} alt={series.title} /></div>}
    <div className="event-detail-body"><div className="event-detail-content">
      {series.summary && <p>{series.summary}</p>}{series.description && <p>{series.description}</p>}
      <h2>Upcoming sessions</h2><p>Times shown in Denver time. Holiday breaks and other skipped dates are omitted.</p>
      {sessions.length ? <div className="class-session-links">{sessions.map(event => <Link key={event.id} to={`/events/${event.id}`}><strong>{formatEventDate(event.date)} · {formatEventTime(event.date)}</strong><span>{event.location || series.location}</span></Link>)}</div> : <p>{available ? 'The next dates will appear as the schedule opens. You can still join the class.' : 'This class is not currently scheduled.'}</p>}
    </div><aside className="event-side"><div><h2>Join the class</h2>{available ? <><p className="account-hint">Join the ongoing class or choose one session. No account is required. A WhatsApp group link is offered after registration when available.</p><RegisterForm seriesId={series.id} seriesSessions={sessions.map(event => ({ eventId: event.id, label: `${formatEventDate(event.date)} · ${formatEventTime(event.date)}` }))} /></> : <p>This class is currently closed to new registrations.</p>}</div></aside></div>
  </main>;
}
