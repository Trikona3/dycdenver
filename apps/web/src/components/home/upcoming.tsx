import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import type { EventItem } from '@/lib/events';
import { formatEventDate, formatEventTime } from '@/lib/events';

export function Upcoming({ events, unavailable }: { events: EventItem[]; unavailable: boolean }) {
  return (
    <section className="upcoming section-rail" id="upcoming" aria-labelledby="upcoming-heading">
      <div className="upcoming-heading">
        <h2 className="home-heading" id="upcoming-heading">Upcoming programmes</h2>
        <Link className="text-link" to="/calendar">Calendar <ArrowUpRight size={16} /></Link>
      </div>
      <div className="upcoming-list">
        {events.map(event => (
          <Link className="upcoming-item" key={event.id} to={event.seriesId ? `/classes/${event.seriesId}` : `/events/${event.id}`}>
            <div>
              <h3>{event.title}</h3>
              <p>Starting {formatEventDate(event.date)}</p>
              <p>{formatEventTime(event.date)}{event.endDate && `–${formatEventTime(event.endDate)}`} · {event.location.startsWith('In person') ? 'In person' : event.location}</p>
            </div>
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        ))}
      </div>
      {!events.length && <p className="upcoming-empty">{unavailable ? 'The schedule is temporarily unavailable.' : 'New programme dates will be announced soon.'}</p>}
      <Link className="text-link" to="/events">All events & classes <ArrowUpRight size={16} /></Link>
    </section>
  );
}
