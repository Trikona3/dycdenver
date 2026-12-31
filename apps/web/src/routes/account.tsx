import { useState } from 'react';
import { Link, redirect, useNavigate, useRevalidator } from 'react-router';
import { CalendarDays, MapPin } from 'lucide-react';
import type { Route } from './+types/account';
import { seo } from '@/lib/seo';
import { requireAuth } from '@/lib/require-auth';
import { useAuth } from '@/hooks/use-auth';
import pb from '@/lib/pocketbase-client';
import { formatEventDate, formatEventTime, isPast } from '@/lib/events';
import type { MemberClass, MemberEvent } from '@/lib/member-events';

export function meta({ matches, location }: Route.MetaArgs) {
  return seo({ matches, location }, {
    title: 'My events | Om Yoga Denver', description: 'Your upcoming and past event registrations.', noindex: true,
  });
}

export async function clientLoader() {
  const user = await requireAuth();
  try {
    const response = await fetch('/api/my-events', {
      method: 'POST', headers: { Authorization: `Bearer ${pb.authStore.token}` },
      cache: 'no-store',
    });
    if (response.status === 401) {
      pb.authStore.clear();
      throw redirect('/login');
    }
    if (!response.ok) return { user, events: [] as MemberEvent[], classes: [] as MemberClass[], error: true };
    const data = await response.json() as { items: MemberEvent[]; classes?: MemberClass[] };
    return { user, events: data.items, classes: data.classes || [], error: false };
  } catch (error) {
    if (error instanceof Response) throw error;
    return { user, events: [] as MemberEvent[], classes: [] as MemberClass[], error: true };
  }
}
clientLoader.hydrate = true as const;

export function HydrateFallback() {
  return <main className="section-rail member-dashboard"><p role="status">Loading your events…</p></main>;
}

export default function Account({ loaderData }: Route.ComponentProps) {
  const { user, events, classes, error } = loaderData;
  const { logout } = useAuth();
  const navigate = useNavigate();
  const revalidator = useRevalidator();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [verificationMessage, setVerificationMessage] = useState('');
  const [verificationBusy, setVerificationBusy] = useState(false);
  const now = new Date();
  const upcoming = events.filter(event => !isPast(event, now));
  const past = events.filter(event => isPast(event, now)).reverse();
  const list = tab === 'upcoming' ? upcoming : past;

  return (
    <main className="section-rail member-dashboard">
      <header className="member-heading">
        <div>
          <span className="eyebrow">YOUR ACCOUNT</span>
          <h1 className="page-title">My classes <span>& events</span></h1>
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
          {classes.length > 0 && <section className="member-classes" aria-label="Your ongoing classes">
            <h2>My classes</h2>
            <div className="member-event-list">{classes.map(item => <article className="member-event" key={item.id}>
              <div className="member-event-info"><span className="member-registration-status">{item.active ? 'Joined' : 'Paused'}</span>
                <h2><Link to={`/classes/${item.id}`}>{item.title}</Link></h2><p>{item.schedule}</p>
                {item.nextSession ? <p><CalendarDays size={16} aria-hidden="true" />Next: {formatEventDate(item.nextSession.date)} · {formatEventTime(item.nextSession.date)}</p> : <p>No upcoming dates scheduled yet.</p>}
                {item.nextSession?.location && <p><MapPin size={16} aria-hidden="true" />{item.nextSession.location}</p>}
              </div>
              <div className="member-actions"><Link className="button button-dark" to={`/classes/${item.id}`}>View class</Link>{item.whatsappUrl && <a className="button button-light" href={item.whatsappUrl} target="_blank" rel="noopener noreferrer">Join WhatsApp group</a>}</div>
            </article>)}</div>
          </section>}
          <h2>My session registrations</h2>
          <div className="member-tabs" aria-label="Event registrations">
            <button type="button" aria-pressed={tab === 'upcoming'} onClick={() => setTab('upcoming')}>Upcoming ({upcoming.length})</button>
            <button type="button" aria-pressed={tab === 'past'} onClick={() => setTab('past')}>Past ({past.length})</button>
          </div>
          {list.length ? (
            <section className="member-event-list" aria-label={tab === 'upcoming' ? 'Upcoming registrations' : 'Past registrations'}>
              {list.map(event => (
                <article className="member-event" key={event.id}>
                  <div className="member-event-info">
                    <span className="member-registration-status">{event.cancelled ? 'Cancelled' : 'Registered'}</span>
                    <h2><Link to={`/events/${event.id}`}>{event.title}</Link></h2>
                    <p><CalendarDays size={16} aria-hidden="true" />{formatEventDate(event.date)} · {formatEventTime(event.date)}</p>
                    {event.location && <p><MapPin size={16} aria-hidden="true" />{event.location}</p>}
                    <small>Registered {formatEventDate(event.registeredAt)}</small>
                  </div>
                  <div className="member-actions"><Link className="button button-dark" to={`/events/${event.id}`}>View event</Link>{event.whatsappUrl && !event.cancelled && <a className="button button-light" href={event.whatsappUrl} target="_blank" rel="noopener noreferrer">Join WhatsApp group</a>}</div>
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
          {!user.verified && <div className="member-note"><p>Register while signed in to keep track of your events here. Earlier guest registrations appear after your email is verified.</p><button type="button" className="button button-dark" disabled={verificationBusy} onClick={async () => { setVerificationBusy(true); try { await pb.collection('users').requestVerification(user.email); setVerificationMessage('If this address has an account, a verification link has been sent.'); } catch { setVerificationMessage('Verification email is currently unavailable. Please contact info@dycdenver.org.'); } finally { setVerificationBusy(false); } }}>Verify email</button>{verificationMessage && <p role="status">{verificationMessage}</p>}</div>}
        </>
      )}
    </main>
  );
}
