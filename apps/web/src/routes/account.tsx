import { useState } from 'react';
import { Link, redirect, useNavigate, useRevalidator } from 'react-router';
import { CalendarDays, MapPin } from 'lucide-react';
import type { Route } from './+types/account';
import { seo } from '@/lib/seo';
import { requireAuth } from '@/lib/require-auth';
import { useAuth } from '@/hooks/use-auth';
import pb from '@/lib/pocketbase-client';
import { formatEventDate, formatEventTime, isPast } from '@/lib/events';
import type { MemberEvent } from '@/lib/member-events';

export function meta({ matches, location }: Route.MetaArgs) {
  return seo({ matches, location }, {
    title: 'My events | Om Yoga Denver', description: 'Your upcoming and past event registrations.', noindex: true,
  });
}

export async function clientLoader() {
  const user = requireAuth();
  try {
    const response = await fetch('/api/my-events', {
      method: 'POST', headers: { Authorization: `Bearer ${pb.authStore.token}` },
      cache: 'no-store',
    });
    if (response.status === 401) {
      pb.authStore.clear();
      throw redirect('/login');
    }
    if (!response.ok) return { user, events: [] as MemberEvent[], error: true };
    const data = await response.json() as { items: MemberEvent[] };
    return { user, events: data.items, error: false };
  } catch (error) {
    if (error instanceof Response) throw error;
    return { user, events: [] as MemberEvent[], error: true };
  }
}
clientLoader.hydrate = true as const;

export function HydrateFallback() {
  return <main className="section-rail member-dashboard"><p role="status">Loading your events…</p></main>;
}

export default function Account({ loaderData }: Route.ComponentProps) {
  const { user, events, error } = loaderData;
  const { logout } = useAuth();
  const navigate = useNavigate();
  const revalidator = useRevalidator();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const now = new Date();
  const upcoming = events.filter(event => !isPast(event, now));
  const past = events.filter(event => isPast(event, now)).reverse();
  const list = tab === 'upcoming' ? upcoming : past;

  return (
    <main className="section-rail member-dashboard">
      <header className="member-heading">
        <div>
          <span className="eyebrow">YOUR ACCOUNT</span>
          <h1 className="page-title">My <span>events</span></h1>
          <p>{typeof user.name === 'string' && user.name ? `${user.name} · ` : ''}{user.email}</p>
        </div>
        <div className="member-actions">
          <Link className="button button-light" to="/events">Find an event</Link>
          <button className="member-signout" type="button" onClick={() => { logout(); navigate('/', { replace: true }); }}>Sign out</button>
        </div>
      </header>

      {error ? (
        <div className="member-empty" role="alert">
          <h2>Your events couldn't load</h2>
          <p>Please try again in a moment.</p>
          <button className="button button-light" type="button" onClick={() => revalidator.revalidate()} disabled={revalidator.state !== 'idle'}>
            {revalidator.state === 'idle' ? 'Try again' : 'Loading…'}
          </button>
        </div>
      ) : (
        <>
          <div className="member-tabs" aria-label="Event registrations">
            <button type="button" aria-pressed={tab === 'upcoming'} onClick={() => setTab('upcoming')}>Upcoming ({upcoming.length})</button>
            <button type="button" aria-pressed={tab === 'past'} onClick={() => setTab('past')}>Past ({past.length})</button>
          </div>
          {list.length ? (
            <section className="member-event-list" aria-label={tab === 'upcoming' ? 'Upcoming registrations' : 'Past registrations'}>
              {list.map(event => (
                <article className="member-event" key={event.id}>
                  <div className="member-event-info">
                    <span className="member-registration-status">Registered</span>
                    <h2><Link to={`/events/${event.id}`}>{event.title}</Link></h2>
                    <p><CalendarDays size={16} aria-hidden="true" />{formatEventDate(event.date)} · {formatEventTime(event.date)}</p>
                    {event.location && <p><MapPin size={16} aria-hidden="true" />{event.location}</p>}
                    <small>Registered {formatEventDate(event.registeredAt)}</small>
                  </div>
                  <Link className="button button-dark" to={`/events/${event.id}`}>View event</Link>
                </article>
              ))}
            </section>
          ) : (
            <div className="member-empty">
              <CalendarDays size={32} aria-hidden="true" />
              <h2>{tab === 'upcoming' ? 'No upcoming registrations yet' : 'No past registrations yet'}</h2>
              <p>{tab === 'upcoming' ? 'Find an event and register while signed in. It will appear here.' : 'Your completed events will appear here.'}</p>
            </div>
          )}
          {!user.verified && <p className="member-note">Register while signed in to keep track of your events here. Earlier registrations made while signed out appear after your email is verified.</p>}
        </>
      )}
    </main>
  );
}
