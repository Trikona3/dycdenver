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
  const imageUrl = event.imageUrl || (isJanuaryGitaParayanamEvent(event) ? '/gita-parayanam-krishna-arjuna.svg' : '');
  const upcomingGitaEvents = getJanuaryGitaParayanamEvents(events).filter(gitaEvent => !isPast(gitaEvent));
  const eventOptions = upcomingGitaEvents.length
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
          {past ? ' · ARCHIVED' : ''}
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

      {event.imageUrl ? (
        <div className="event-detail-image">
          <img src={event.imageUrl} alt={event.title} />
        </div>
      ) : null}

      <div className="event-detail-body">
        <div className="event-detail-content">
          {imageUrl ? (
            <img className="event-detail-image" src={imageUrl} alt="Krishna guiding Arjuna's chariot on the battlefield of the Bhagavad Gita" />
          ) : null}
          {event.summary ? (
            <p style={{ fontSize: 19, color: 'var(--chalk)', lineHeight: 1.7 }}>{event.summary}</p>
          ) : null}
          {event.description ? <p>{event.description}</p> : null}
          <ShareButtons title={event.title} path={`/events/${event.id}${past ? '' : '#register'}`} />
        </div>

        <div className="event-side">
          <div>
            <h3 style={{ fontSize: 20, fontWeight: 500, marginBottom: 14 }}>
              {past ? 'This event has passed' : eventOptions ? 'Register to recite with the team' : 'Register'}
            </h3>
            {past ? (
              <p style={{ color: 'var(--subtle)', lineHeight: 1.7 }}>
                Registration is closed for this past event. See our{' '}
                <Link to="/events" style={{ color: 'var(--clay)' }}>
                  upcoming events
                </Link>{' '}
                for more.
              </p>
            ) : (
              <RegisterForm eventId={event.id} eventOptions={eventOptions} />
            )}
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
