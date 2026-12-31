import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { EventItem } from '@/lib/events';
import { EventCard } from '@/components/events/events-page';
import { EventSlider } from '@/components/events/event-slider';

export function Upcoming({ events, unavailable, mobile = false }: { events: EventItem[]; unavailable: boolean; mobile?: boolean }) {
  const [index, setIndex] = useState(0);
  const selected = Math.min(index, Math.max(0, events.length - 1));
  const current = events[selected];
  const move = (direction: number) => {
    if (events.length > 1) setIndex(value => (value + direction + events.length) % events.length);
  };

  if (mobile) {
    const prioritized = [...events].sort((a, b) => Number(b.type === 'event') - Number(a.type === 'event')).slice(0, 3);
    return <section className="mobile-upcoming section-rail events-carousel-section" id="upcoming-mobile" aria-labelledby="mobile-upcoming-heading">
      <h2 id="mobile-upcoming-heading" className="home-heading">Upcoming</h2>
      {prioritized.length ? <EventSlider count={prioritized.length} resetKey={prioritized.map(event => event.id).join(',')}>
        {prioritized.map(event => <EventCard key={event.id} event={event} archived={false} />)}
      </EventSlider> : <p className="upcoming-empty">{unavailable ? 'The schedule is temporarily unavailable.' : 'New programme dates will be announced soon.'}</p>}
    </section>;
  }

  return (
    <section className="upcoming landing-upcoming" id="upcoming" aria-labelledby="upcoming-heading" aria-roledescription="carousel">
      <div className="upcoming-heading">
        <h2 id="upcoming-heading">Upcoming programmes</h2>
        <div className="upcoming-controls" aria-label="Programme slider controls">
          <button type="button" onClick={() => move(-1)} disabled={events.length < 2} aria-label="Previous programme"><ChevronLeft size={18} /></button>
          <span aria-live="polite">{events.length ? selected + 1 : 0} / {events.length}</span>
          <button type="button" onClick={() => move(1)} disabled={events.length < 2} aria-label="Next programme"><ChevronRight size={18} /></button>
        </div>
      </div>
      {current ? (
        <div className="upcoming-slide" role="group" aria-roledescription="slide" aria-label={`${selected + 1} of ${events.length}`} aria-live="polite">
          <EventCard key={current.id} event={current} archived={false} />
        </div>
      ) : <p className="upcoming-empty">{unavailable ? 'The schedule is temporarily unavailable.' : 'New programme dates will be announced soon.'}</p>}
    </section>
  );
}
