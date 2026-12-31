import { useState } from 'react';
import { Link } from 'react-router';
import { Calendar, Clock, MapPin, ArrowRight, Repeat2, GraduationCap, Ticket, Megaphone, ChevronLeft, ChevronRight } from 'lucide-react';
import type { EventItem } from '@/lib/events';
import { distinctClassEvents, formatEventDate, formatEventTime, isJanuaryGitaParayanamEvent, isPast } from '@/lib/events';
import { denverDateKey } from '@/lib/calendar';
import { eventWindowBounds, inEventWindow, shiftEventWindow, type EventWindow } from '@/lib/event-window';
import { EventSlider } from './event-slider';
import './events-carousel.css';

export function EventCard({ event, archived }: { event: EventItem; archived: boolean }) {
  const imageUrl = event.imageUrl || (isJanuaryGitaParayanamEvent(event) ? '/gita-parayanam-krishna-arjuna.svg' : '');
  const TypeIcon = event.type === 'class' ? GraduationCap : event.type === 'announcement' ? Megaphone : Ticket;

  return (
    <Link to={event.seriesId ? `/classes/${event.seriesId}` : `/events/${event.id}`} className={`event-card event-card-${event.type}${archived ? ' archive-card' : ''}`}>
      <div className="event-card-image">
        {imageUrl ? <img src={imageUrl} alt={event.title} loading="lazy" /> : <div className="event-card-placeholder" aria-hidden="true"><TypeIcon size={64} strokeWidth={1.25} /><span>{event.type === 'class' ? 'Learn & practise together' : event.type === 'event' ? 'Come together in community' : 'From our community'}</span></div>}
        <span className="event-type-badge"><TypeIcon size={15} aria-hidden="true" />{event.type}</span>
      </div>
      <div className="event-card-body">
        <h3>{event.title}</h3>
        {event.summary ? (
          <p className="event-card-summary">{event.summary}</p>
        ) : null}
        <div className="event-meta">
          <span className="event-meta-row event-when">
            <span><Calendar size={14} aria-hidden="true" /> <time dateTime={event.date}>{formatEventDate(event.date)}</time></span>
            <span><Clock size={14} aria-hidden="true" /> {formatEventTime(event.date)}</span>
          </span>
          {event.location ? (
            <span className="event-meta-row event-venue">
              <MapPin size={14} aria-hidden="true" /> {event.location}
            </span>
          ) : null}
        </div>
        {event.recurrenceLabel && <p className="event-card-recurrence"><Repeat2 size={14} aria-hidden="true" /> {event.recurrenceLabel}</p>}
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
  const [range, setRange] = useState<EventWindow>('month');
  const [anchor, setAnchor] = useState(() => {
    const today = denverDateKey(now);
    return upcoming.some(event => inEventWindow(event, 'month', today)) ? today : denverDateKey(upcoming[0]?.date || now);
  });
  // Filter occurrences before grouping recurring classes so each period shows its own next session.
  const source = tab === 'upcoming'
    ? events.filter(event => !isPast(event, now)).sort((a, b) => a.date.localeCompare(b.date))
    : events.filter(event => isPast(event, now)).sort((a, b) => b.date.localeCompare(a.date));
  const list = distinctClassEvents(source.filter(event => inEventWindow(event, range, anchor)));
  const period = range === 'all' ? '' : eventWindowBounds(range, anchor).label;

  return (
    <section className={`section-rail events-page events-carousel-section${embedded ? ' home-events' : ''}`}>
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
          aria-pressed={tab === 'upcoming'}
          onClick={() => { setTab('upcoming'); setRange('all'); }}
        >
          Upcoming ({upcoming.length})
        </button>
        <button
          type="button"
          className={tab === 'archive' ? 'selected' : ''}
          aria-pressed={tab === 'archive'}
          onClick={() => { setTab('archive'); setRange('all'); }}
        >
          Archive ({archived.length})
        </button>
      </div>

      <div className="event-period-toolbar">
        <label>Show<select aria-label="Event date range" value={range} onChange={event => setRange(event.target.value as EventWindow)}><option value="all">{tab === 'upcoming' ? 'All upcoming' : 'All past'}</option><option value="month">Month</option><option value="week">Week</option></select></label>
        {range !== 'all' && <div className="event-period-nav">
          <button type="button" aria-label={`Previous ${range}`} onClick={() => setAnchor(shiftEventWindow(range, anchor, -1))}><ChevronLeft size={18} /></button>
          <span aria-live="polite">{period}</span>
          <button type="button" aria-label={`Next ${range}`} onClick={() => setAnchor(shiftEventWindow(range, anchor, 1))}><ChevronRight size={18} /></button>
          <button type="button" className="event-period-today" onClick={() => setAnchor(denverDateKey(new Date()))}>Today</button>
        </div>}
      </div>

      {list.length === 0 ? (
        <p className="empty-note">
          {range !== 'all' ? `No ${tab === 'archive' ? 'past ' : 'upcoming '}programmes in ${period}. Choose another ${range} or show ${tab === 'archive' ? 'all past' : 'all upcoming'}.` : tab === 'upcoming'
            ? 'No upcoming events right now. Please check back soon.'
            : 'No past events to show yet.'}
        </p>
      ) : (
        <EventSlider count={list.length} resetKey={`${tab}-${range}-${anchor}-${list.map(event => event.id).join(',')}`}>
          {list.map((e) => (
            <EventCard key={e.id} event={e} archived={tab === 'archive'} />
          ))}
        </EventSlider>
      )}
    </section>
  );
}
