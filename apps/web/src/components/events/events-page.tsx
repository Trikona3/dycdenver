import { useState } from 'react';
import { Link } from 'react-router';
import { Calendar, Clock, MapPin, ArrowRight, Repeat2 } from 'lucide-react';
import type { EventItem } from '@/lib/events';
import { distinctClassEvents, formatEventDate, formatEventTime, isJanuaryGitaParayanamEvent, isPast } from '@/lib/events';

export function EventCard({ event, archived }: { event: EventItem; archived: boolean }) {
  const imageUrl = event.imageUrl || (isJanuaryGitaParayanamEvent(event) ? '/gita-parayanam-krishna-arjuna.svg' : '');

  return (
    <Link to={event.seriesId ? `/classes/${event.seriesId}` : `/events/${event.id}`} className={`event-card${archived ? ' archive-card' : ''}`}>
      <div className="event-card-image">
        {imageUrl ? <img src={imageUrl} alt={event.title} loading="lazy" /> : null}
        <span className="event-type-badge">{event.type}</span>
      </div>
      <div className="event-card-body">
        <h3>{event.title}</h3>
        {event.summary ? (
          <p style={{ fontSize: 15, color: 'var(--subtle)', lineHeight: 1.6 }}>{event.summary}</p>
        ) : null}
        <div className="event-meta">
          {event.recurrenceLabel && <span><Repeat2 size={15} aria-hidden="true" /> {event.recurrenceLabel}</span>}
          <span>
            <Calendar size={15} /> {formatEventDate(event.date)}
          </span>
          <span>
            <Clock size={15} /> {formatEventTime(event.date)}
          </span>
          {event.location ? (
            <span>
              <MapPin size={15} /> {event.location}
            </span>
          ) : null}
        </div>
        <div className="event-card-actions">
          <span className="button button-light">
            {event.seriesId ? 'View class & dates' : archived ? 'View details' : 'Register'} <ArrowRight size={15} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function EventsPage({ events, embedded = false }: { events: EventItem[]; embedded?: boolean }) {
  const [tab, setTab] = useState<'upcoming' | 'archive'>('upcoming');
  const now = new Date();
  const upcoming = distinctClassEvents(events
    .filter((e) => !isPast(e, now))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
  const archived = distinctClassEvents(events
    .filter((e) => isPast(e, now))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  const list = tab === 'upcoming' ? upcoming : archived;

  return (
    <section className={embedded ? 'section-rail events-page home-events' : 'section-rail events-page'}>
      <div className="events-head">
        <div>
          <span className="eyebrow" style={{ color: 'var(--clay)' }}>
            EVENTS · CLASSES · ANNOUNCEMENTS
          </span>
          {embedded ? (
            <h2 className="home-heading">What's <span>happening</span></h2>
          ) : (
            <h1 className="page-title">What's <span>happening</span></h1>
          )}
        </div>
        <p style={{ maxWidth: 340, color: 'var(--subtle)', fontSize: 17, lineHeight: 1.7, paddingBottom: 6 }}>
          Join an upcoming event, register your place, ask a question, or share with friends.
        </p>
      </div>
      <p className="free-note">All programs and events are free.</p>

      <div className="event-tabs">
        <button
          type="button"
          className={tab === 'upcoming' ? 'selected' : ''}
          onClick={() => setTab('upcoming')}
        >
          Upcoming ({upcoming.length})
        </button>
        <button
          type="button"
          className={tab === 'archive' ? 'selected' : ''}
          onClick={() => setTab('archive')}
        >
          Archive ({archived.length})
        </button>
      </div>

      {list.length === 0 ? (
        <p className="empty-note">
          {tab === 'upcoming'
            ? 'No upcoming events right now. Please check back soon.'
            : 'No past events to show yet.'}
        </p>
      ) : (
        <div className="events-grid">
          {list.map((e) => (
            <EventCard key={e.id} event={e} archived={tab === 'archive'} />
          ))}
        </div>
      )}
    </section>
  );
}
