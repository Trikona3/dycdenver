import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin, CalendarDays } from 'lucide-react';
import type { EventItem } from '@/lib/events';
import { formatEventDate, formatEventTime, isPast } from '@/lib/events';
import { calendarDateLabel, denverDateKey, eventOnDate, monthCells, shiftMonth } from '@/lib/calendar';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function ScheduleItem({ event }: { event: EventItem }) {
  const sameDay = !event.endDate || denverDateKey(event.date) === denverDateKey(event.endDate);
  return (
    <Link to={`/events/${event.id}`} className="schedule-item">
      <span className={`schedule-type schedule-type-${event.type}`}>{event.type}</span>
      <h3>{event.title}<ArrowUpRight size={17} aria-hidden="true" /></h3>
      <p>{formatEventTime(event.date)}{event.endDate && <> – {!sameDay && `${formatEventDate(event.endDate)} · `}{formatEventTime(event.endDate)}</>}</p>
      {event.location && <p className="schedule-location"><MapPin size={14} aria-hidden="true" />{event.location}</p>}
    </Link>
  );
}

export function EventCalendar({ events, today, embedded = false }: { events: EventItem[]; today: string; embedded?: boolean }) {
  const todayKey = denverDateKey(today);
  const nextEvent = events.find(event => !isPast(event, new Date(today)));
  const initialDay = nextEvent ? denverDateKey(nextEvent.date) : todayKey;
  const [month, setMonth] = useState(initialDay.slice(0, 7));
  const [selected, setSelected] = useState(initialDay);
  const [view, setView] = useState<'month' | 'agenda'>('month');
  const [type, setType] = useState('all');
  const dayRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pendingFocus = useRef<string | null>(null);
  const filtered = events.filter(event => type === 'all' || event.type === type);
  const cells = monthCells(month);
  const monthEvents = filtered.filter(event => cells.some(day => day && eventOnDate(event, day)));
  const dayEvents = filtered.filter(event => eventOnDate(event, selected));
  const focusDay = selected.startsWith(month) ? selected : `${month}-01`;

  useEffect(() => {
    if (pendingFocus.current) {
      dayRefs.current[pendingFocus.current]?.focus();
      pendingFocus.current = null;
    }
  }, [month, selected]);

  function navigateMonth(offset: number) {
    const next = shiftMonth(month, offset);
    setMonth(next);
    const first = filtered.find(event => denverDateKey(event.date).startsWith(next));
    setSelected(first ? denverDateKey(first.date) : `${next}-01`);
  }

  function onDayKey(event: KeyboardEvent<HTMLButtonElement>, day: string) {
    const date = new Date(`${day}T12:00:00Z`);
    const shifts: Record<string, number> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7,
      Home: -date.getUTCDay(), End: 6 - date.getUTCDay(),
    };
    if (!(event.key in shifts)) return;
    event.preventDefault();
    date.setUTCDate(date.getUTCDate() + shifts[event.key]);
    const next = date.toISOString().slice(0, 10);
    pendingFocus.current = next;
    setSelected(next);
    setMonth(next.slice(0, 7));
  }

  return (
    <section className={embedded ? 'calendar-page home-calendar section-rail' : 'calendar-page section-rail'}>
      <header className="calendar-page-heading">
        <div>{embedded ? <h2 className="home-heading">Community <span>calendar</span></h2> : <h1 className="page-title">Community <span>calendar</span></h1>}<p>Find your next practice. All times in Denver.</p><p className="free-note">All programs and events are free.</p></div>
        <Link className="text-link" to="/events">All events <ArrowUpRight size={16} /></Link>
      </header>
      <div className="calendar-toolbar">
        <div className="calendar-month-nav">
          <button type="button" onClick={() => navigateMonth(-1)} className="calendar-icon-button" aria-label="Previous month"><ChevronLeft size={20} /></button>
          <h2 aria-live="polite">{calendarDateLabel(`${month}-01`, { month: 'long', year: 'numeric' })}</h2>
          <button type="button" onClick={() => navigateMonth(1)} className="calendar-icon-button" aria-label="Next month"><ChevronRight size={20} /></button>
        </div>
        <button type="button" className="calendar-today" onClick={() => { setMonth(todayKey.slice(0, 7)); setSelected(todayKey); }}>Today</button>
        <div className="calendar-view-controls">
          <label className="sr-only" htmlFor="calendar-type">Activity type</label>
          <select id="calendar-type" value={type} onChange={event => setType(event.target.value)}>
            <option value="all">All activities</option><option value="class">Classes</option>
            <option value="event">Events</option><option value="announcement">Announcements</option>
          </select>
          <div className="calendar-view-switch" aria-label="Calendar view">
            <button type="button" aria-pressed={view === 'month'} onClick={() => setView('month')}>Month</button>
            <button type="button" aria-pressed={view === 'agenda'} onClick={() => setView('agenda')}>Agenda</button>
          </div>
        </div>
      </div>
      {view === 'month' ? (
        <div className="calendar-layout">
          <div className="calendar-month" aria-label="Choose a date">
            <div className="calendar-weekdays" aria-hidden="true">{weekdays.map(day => <span key={day}>{day}</span>)}</div>
            <div className="calendar-days">
              {cells.map((day, index) => {
                if (!day) return <div key={`empty-${index}`} className="calendar-blank" aria-hidden="true" />;
                const items = filtered.filter(event => eventOnDate(event, day));
                return (
                  <button key={day} type="button" ref={element => { dayRefs.current[day] = element; }}
                    className={`calendar-day${selected === day ? ' is-selected' : ''}${todayKey === day ? ' is-today' : ''}`}
                    aria-label={`${calendarDateLabel(day, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}, ${items.length} ${items.length === 1 ? 'activity' : 'activities'}`}
                    aria-pressed={selected === day} aria-current={todayKey === day ? 'date' : undefined}
                    tabIndex={day === focusDay ? 0 : -1} onKeyDown={event => onDayKey(event, day)} onClick={() => setSelected(day)}>
                    <span className="calendar-day-number">{Number(day.slice(-2))}</span>
                    {items.length > 0 && <>
                      <span className="calendar-day-count" aria-hidden="true">{items.length}</span>
                      <span className="calendar-day-events" aria-hidden="true">
                        {items.slice(0, 2).map(item => <span key={item.id} className={`calendar-chip calendar-chip-${item.type}`}>{formatEventTime(item.date)} · {item.title}</span>)}
                        {items.length > 2 && <span className="calendar-more">+{items.length - 2} more</span>}
                      </span>
                    </>}
                  </button>
                );
              })}
            </div>
            <p className="calendar-hint">Select a date to see details and register.</p>
          </div>
          <section className="calendar-day-agenda" aria-labelledby="selected-date-heading" aria-live="polite">
            <h2 id="selected-date-heading">{calendarDateLabel(selected, { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
            {dayEvents.length ? dayEvents.map(event => <ScheduleItem key={event.id} event={event} />) : (
              <div className="calendar-empty"><CalendarDays size={28} aria-hidden="true" /><p>No activities on this date.</p>
                {nextEvent && <button type="button" className="text-link" onClick={() => { setType('all'); setMonth(denverDateKey(nextEvent.date).slice(0, 7)); setSelected(denverDateKey(nextEvent.date)); }}>See the next event <ArrowUpRight size={16} /></button>}
              </div>
            )}
          </section>
        </div>
      ) : (
        <section className="calendar-agenda" aria-label="Monthly agenda">
          {monthEvents.length ? monthEvents.map(event => (
            <div className="calendar-agenda-row" key={event.id}>
              <div className="calendar-agenda-date"><strong>{calendarDateLabel(denverDateKey(event.date), { day: 'numeric' })}</strong><span>{calendarDateLabel(denverDateKey(event.date), { month: 'short', weekday: 'short' })}</span></div>
              <ScheduleItem event={event} />
            </div>
          )) : <div className="calendar-empty"><CalendarDays size={28} aria-hidden="true" /><p>No activities this month{type !== 'all' ? ' for this filter' : ''}.</p><button type="button" className="text-link" onClick={() => navigateMonth(1)}>Next month <ChevronRight size={16} /></button></div>}
        </section>
      )}
    </section>
  );
}
