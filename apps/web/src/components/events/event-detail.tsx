import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Calendar, Clock, MapPin, ExternalLink, ChevronDown } from 'lucide-react';
import type { EventItem } from '@/lib/events';
import { formatEventDate, formatEventTime, formatGitaRegistrationOption, getJanuaryGitaParayanamEvents, isJanuaryGitaParayanamEvent, isPast } from '@/lib/events';
import { RegisterForm } from '@/components/events/register-form';
import { QuestionForm } from '@/components/events/question-form';
import { ShareButtons } from '@/components/events/share-buttons';

export function EventDetail({ event, events = [] }: { event: EventItem; events?: EventItem[] }) {
  const past = isPast(event);
  const closed = past || event.cancelled;
  const imageUrl = event.imageUrl || (isJanuaryGitaParayanamEvent(event) ? '/gita-parayanam-krishna-arjuna.svg' : '');
  const upcomingGitaEvents = getJanuaryGitaParayanamEvents(events).filter(gitaEvent => !isPast(gitaEvent));
  const eventOptions = isJanuaryGitaParayanamEvent(event) && upcomingGitaEvents.length
    ? upcomingGitaEvents.map(gitaEvent => ({ eventId: gitaEvent.id, label: formatGitaRegistrationOption(gitaEvent) }))
    : undefined;
  const [questionOpen, setQuestionOpen] = useState(false);

  return (
    <div className="section-rail event-detail">
      <Link to="/events" className="back-link">
        <ArrowLeft size={16} /> All events
      </Link>

      <div className="event-detail-head">
        <span className="eyebrow" style={{ color: 'var(--clay)' }}>
          {event.type.toUpperCase()}
          {event.cancelled ? ' · CANCELLED' : past ? ' · ARCHIVED' : ''}
        </span>
        <h1 className="page-title">{event.title}</h1>
        <div className="event-detail-meta">
          <span>
            <Calendar size={16} /> {formatEventDate(event.date)} · {formatEventTime(event.date)}
          </span>
          {event.endDate ? (
            <span>
              <Clock size={16} /> ends {formatEventTime(event.endDate)}
            </span>
          ) : null}
          {event.location ? (
            <span>
              <MapPin size={16} />
              {event.locationUrl ? (
                <a href={event.locationUrl} target="_blank" rel="noopener noreferrer">
                  {event.location} <ExternalLink size={13} />
                </a>
              ) : (
                event.location
              )}
            </span>
          ) : null}
        </div>
        <p className="free-note">All programs and events are free.</p>
      </div>

      {imageUrl ? (
        <div className="event-detail-image">
          <img src={imageUrl} alt={event.title} />
        </div>
      ) : null}

      <div className="event-detail-body">
        <div className="event-detail-content">
          {event.summary ? (
            <p style={{ fontSize: 19, color: 'var(--chalk)', lineHeight: 1.7 }}>{event.summary}</p>
          ) : null}
          {event.description ? <p>{event.description}</p> : null}
          <ShareButtons title={event.title} path={`/events/${event.id}${past ? '' : '#register'}`} />
        </div>

        <div className="event-side">
          <div>
            <h3 style={{ fontSize: 20, fontWeight: 500, marginBottom: 14 }}>
              {event.cancelled ? 'This session is cancelled' : past ? 'This event has passed' : eventOptions ? 'Register to recite with the team' : 'Attend this session'}
            </h3>
            {closed ? (
              <p style={{ color: 'var(--subtle)', lineHeight: 1.7 }}>
                Registration is closed for this session. See our{' '}
                <Link to="/events" style={{ color: 'var(--clay)' }}>
                  upcoming events
                </Link>{' '}
                for more.
              </p>
            ) : (
              <RegisterForm
                eventId={event.id}
                eventOptions={eventOptions}
                showGitaPledge={isJanuaryGitaParayanamEvent(event)}
              />
            )}
            {event.seriesId && <p className="account-alternative"><Link to={`/classes/${event.seriesId}`}>Join the ongoing class or see its schedule</Link></p>}
            <details className="event-question" onToggle={(e) => setQuestionOpen(e.currentTarget.open)}>
              <summary>Have a question? <ChevronDown size={16} aria-hidden="true" /></summary>
              {questionOpen ? <QuestionForm eventId={event.id} /> : null}
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
