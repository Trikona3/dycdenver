import { useEffect, useState } from 'react';
import { CalendarDays, MapPin } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { RegisterForm } from '@/components/events/register-form';
import type { EventItem } from '@/lib/events';
import { formatEventDate, formatEventTime, formatGitaRegistrationOption, isPast } from '@/lib/events';
import { Link } from 'react-router';

const popupDismissalKey = 'gita-parayanam-january-2027-dismissed';

export function GitaParayanamPopup({ events }: { events: EventItem[] }) {
  const [open, setOpen] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState('');

  useEffect(() => {
    if (Date.now() >= Date.UTC(2027, 0, 15, 3, 15)) return;

    try {
      if (window.sessionStorage.getItem(popupDismissalKey)) return;
    } catch {
      // The announcement can still be dismissed for this render if storage is unavailable.
    }

    const timeout = window.setTimeout(() => setOpen(true), 900);
    return () => window.clearTimeout(timeout);
  }, []);

  function onOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) return;

    try {
      window.sessionStorage.setItem(popupDismissalKey, 'true');
    } catch {
      // Closing the dialog still works when storage is unavailable.
    }
  }

  const upcomingEvents = events.filter(event => !isPast(event));
  const selectedEvent = upcomingEvents.find(event => event.id === selectedEventId)
    || upcomingEvents[0]
    || events[0];
  const imageUrl = selectedEvent?.imageUrl || '/gita-parayanam-krishna-arjuna.svg';
  const eventOptions = upcomingEvents
    .map(event => ({ eventId: event.id, label: formatGitaRegistrationOption(event) }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gita-dialog">
        <div className="gita-dialog-art">
          <img
            src={imageUrl}
            alt={selectedEvent?.title || 'Bhagavad Gita Parayanam'}
          />
          <span>BHAGAVAD GITA PARAYANAM</span>
        </div>
        <div className="gita-dialog-copy">
          <DialogTitle>Chant the Bhagavad Gita with us</DialogTitle>
          <DialogDescription>
            Join Om Yoga Denver at Sai Baba Temple for these January recitations.
          </DialogDescription>
          <ul className="gita-dialog-dates">
            {events.length === 2 ? events.map(event => (
              <li key={event.id}>
                <CalendarDays size={18} aria-hidden="true" />
                <span>
                  <strong>{formatEventDate(event.date)} · {formatEventTime(event.date)}</strong>
                  <small>{event.title.split(' - ').at(-1)}</small>
                </span>
              </li>
            )) : (
              <>
                <li><CalendarDays size={18} aria-hidden="true" /><span><strong>Friday, January 1, 2027 · 7:00 PM</strong><small>Chapters 1-9</small></span></li>
                <li><CalendarDays size={18} aria-hidden="true" /><span><strong>Thursday, January 14, 2027 · 7:00 PM</strong><small>Chapters 10-18</small></span></li>
              </>
            )}
          </ul>
          <p className="gita-dialog-location"><MapPin size={16} aria-hidden="true" /> Sai Baba Temple</p>
          {eventOptions.length ? (
            <RegisterForm
              eventId={selectedEvent?.id}
              eventOptions={eventOptions}
              onEventChange={setSelectedEventId}
            />
          ) : (
            <>
              <p className="gita-registration-note">
                Registration is only for those reciting with the team. All devotees are welcome to chant with us without registering.
              </p>
              <Link className="button button-light gita-events-link" to="/events" onClick={() => onOpenChange(false)}>
                View event details and register
              </Link>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
