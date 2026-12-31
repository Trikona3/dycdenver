import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { EventItem } from '@/lib/events';
import { EventCard } from '@/components/events/events-page';

export function Upcoming({ events, unavailable }: { events: EventItem[]; unavailable: boolean }) {
  const [index, setIndex] = useState(0);
  const selected = Math.min(index, Math.max(0, events.length - 1));
  const current = events[selected];
  const move = (direction: number) => {
    if (events.length > 1) setIndex(value => (value + direction + events.length) % events.length);
  };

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
