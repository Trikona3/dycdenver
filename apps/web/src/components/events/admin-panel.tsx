import { useCallback, useEffect, useState } from 'react';
import { Trash2, Pencil, Plus, Check } from 'lucide-react';
import { adminRequest, uploadFormImage } from '@/lib/admin-request';
import { ImagePicker } from '@/components/events/image-picker';
import type { EventItem, EventType } from '@/lib/events';
import { formatEventDate } from '@/lib/events';
import { ClassManager } from '@/components/events/class-manager';

type Registration = {
  id: string;
  name: string;
  email: string;
  phone: string;
  remarks?: string;
  accountConsent: boolean;
  gitaPledge: boolean;
  registrationKind?: 'session' | 'series';
  seriesTitle?: string;
  created: string;
  expand?: { event?: EventItem | EventItem[] };
};

type Question = {
  id: string;
  name: string;
  email: string;
  question: string;
  answer: string;
  answered: boolean;
  created: string;
  expand?: { event?: EventItem };
};

function toLocalInput(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalInput(local: string): string {
  if (!local) return '';
  return new Date(local).toISOString();
}

function EventForm({
  event,
  onSaved,
  onCancel,
}: {
  event: EventItem | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const fd = new FormData(e.currentTarget);
    const payload = {
      title: String(fd.get('title') || ''),
      type: String(fd.get('type') || 'event') as EventType,
      summary: String(fd.get('summary') || ''),
      description: String(fd.get('description') || ''),
      date: fromLocalInput(String(fd.get('date') || '')),
      endDate: fromLocalInput(String(fd.get('endDate') || '')),
      location: String(fd.get('location') || ''),
      locationUrl: String(fd.get('locationUrl') || ''),
      imageUrl: String(fd.get('imageUrl') || ''),
      capacity: Number(fd.get('capacity') || 0),
      whatsappUrl: String(fd.get('whatsappUrl') || ''),
    };
    try {
      payload.imageUrl = await uploadFormImage(fd, payload.type === 'class' ? 'classes' : 'events');
      await adminRequest({ operation: 'save_event', id: event?.id, data: payload });
      onSaved();
    } catch (err: unknown) {
      const e = err as { response?: { message?: string } };
      setError(err instanceof Error ? err.message : e?.response?.message || 'Could not save. Please try again.');
      setBusy(false);
    }
  }

  return (
    <div className="admin-form">
      <h3 style={{ fontSize: 20, fontWeight: 500 }}>{event ? 'Edit event' : 'New event'}</h3>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: '16px' }}>
        <label>
          Title<input name="title" defaultValue={event?.title || ''} required />
        </label>
        <div className="form-row">
          <label>
            Type
            <select name="type" defaultValue={event?.type || 'event'}>
              <option value="event">Event</option>
              <option value="class">Class</option>
              <option value="announcement">Announcement</option>
            </select>
          </label>
          <label>
            Capacity<input name="capacity" type="number" min="0" defaultValue={event?.capacity ?? 0} />
          </label>
        </div>
        <label>
          Summary<input name="summary" defaultValue={event?.summary || ''} />
        </label>
        <label>
          Description<textarea name="description" rows={4} defaultValue={event?.description || ''} />
        </label>
        <div className="form-row">
          <label>
            Start date<input name="date" type="datetime-local" defaultValue={toLocalInput(event?.date || '')} required />
          </label>
          <label>
            End date<input name="endDate" type="datetime-local" defaultValue={toLocalInput(event?.endDate || '')} />
          </label>
        </div>
        <div className="form-row">
          <label>
            Location<input name="location" defaultValue={event?.location || ''} />
          </label>
          <label>
            Location URL<input name="locationUrl" type="url" defaultValue={event?.locationUrl || ''} />
          </label>
        </div>
        <ImagePicker initialUrl={event?.imageUrl} disabled={busy} />
        <label>WhatsApp group invite (optional)<input name="whatsappUrl" type="url" defaultValue={event?.whatsappUrl || ''} placeholder="https://chat.whatsapp.com/…" /></label>
        {error ? <p className="field-error">{error}</p> : null}
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="submit" className="button button-light" disabled={busy} style={{ minHeight: 44 }}>
            {busy ? 'Saving…' : 'Save event'}
          </button>
          <button type="button" className="button button-dark" disabled={busy} onClick={onCancel} style={{ minHeight: 44 }}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export function AdminPanel() {
  const [sourceEvent, setSourceEvent] = useState<EventItem | null>(null);
  const [tab, setTab] = useState<'events' | 'series' | 'registrations' | 'questions' | 'users'>('events');
  const [users, setUsers] = useState<{ id: string; email: string; name: string; role: string; verified: boolean; created: string }[]>([]);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [regs, setRegs] = useState<Registration[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  type ListTab = 'events' | 'registrations' | 'questions' | 'users';
  const [listLoading, setListLoading] = useState<Partial<Record<ListTab, boolean>>>({ events: true });
  const [listErrors, setListErrors] = useState<Partial<Record<ListTab, string>>>({});
  const loading = tab !== 'series' && listLoading[tab] !== false;
  const listError = tab === 'series' ? '' : listErrors[tab];
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<EventItem | null>(null);
  const [answerFor, setAnswerFor] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');

  const loadList = useCallback(async (target: ListTab) => {
    setListLoading(state => ({ ...state, [target]: true }));
    setListErrors(state => ({ ...state, [target]: '' }));
    try {
      const payload = target === 'events' ? { operation: 'list_events' }
        : target === 'users' ? { operation: 'list_users' }
        : { operation: 'list', collection: target === 'questions' ? 'event_questions' : 'registrations' };
      const result = await adminRequest(payload);
      if (!Array.isArray(result.items)) throw new Error('The list could not be read. Please try again.');
      if (target === 'events') setEvents(result.items as EventItem[]);
      if (target === 'registrations') setRegs(result.items as Registration[]);
      if (target === 'questions') setQuestions(result.items as Question[]);
      if (target === 'users') setUsers(result.items);
    } catch (error) {
      setListErrors(state => ({ ...state, [target]: error instanceof Error ? error.message : 'This list could not load. Please try again.' }));
    } finally {
      setListLoading(state => ({ ...state, [target]: false }));
    }
  }, []);
  const loadEvents = () => loadList('events');
  const loadQuestions = () => loadList('questions');

  useEffect(() => {
    if (tab !== 'series') void loadList(tab);
  }, [tab, loadList]);

  async function deleteEvent(id: string) {
    if (!confirm('Delete this event? Registrations and questions linked to it will also be removed.')) return;
    await adminRequest({ operation: 'delete_event', id });
    loadEvents();
  }

  async function submitAnswer(id: string) {
    await adminRequest({ operation: 'answer', id, answer: answerText });
    setAnswerFor(null);
    setAnswerText('');
    loadQuestions();
  }

  return (
    <div className="section-rail" style={{ paddingTop: 40, paddingBottom: 64 }}>
      <div className="events-head">
        <div>
          <span className="eyebrow" style={{ color: 'var(--clay)' }}>
            MANAGEMENT
          </span>
          <h1 className="page-title">
            Manage <span>classes & events</span>
          </h1>
        </div>
        {tab === 'events' && !showForm ? (
          <button
            type="button"
            className="button button-light"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            style={{ minHeight: 44 }}
          >
            <Plus size={16} /> Add event
          </button>
        ) : null}
      </div>

      <div className="admin-tabs">
        <button type="button" className={tab === 'users' ? 'selected' : ''} onClick={() => setTab('users')}>Users</button>
        <button type="button" className={tab === 'series' ? 'selected' : ''} onClick={() => setTab('series')}>Recurring classes</button>
        <button type="button" className={tab === 'events' ? 'selected' : ''} onClick={() => setTab('events')}>
          Events
        </button>
        <button
          type="button"
          className={tab === 'registrations' ? 'selected' : ''}
          onClick={() => setTab('registrations')}
        >
          Registrations
        </button>
        <button type="button" className={tab === 'questions' ? 'selected' : ''} onClick={() => setTab('questions')}>
          Questions
        </button>
      </div>
      {listError && <p className="field-error" role="alert">{listError} <button type="button" className="icon-btn" onClick={() => { if (tab !== 'series') void loadList(tab); }}>Try again</button></p>}
      {tab === 'series' && <ClassManager request={adminRequest} sourceEvent={sourceEvent} onSourceComplete={() => { setSourceEvent(null); loadEvents(); }} />}
      {tab === 'users' && <>{loading && <p className="empty-note">Loading users...</p>}<div className="member-event-list">{users.map(user => <article className="member-event" key={user.id}><div><h2>{user.name || 'Community member'}</h2><p>{user.email}</p><small>{user.role === 'admin' ? 'Administrator' : 'Member'} · {user.verified ? 'Email verified' : 'Email not verified'} · Joined {formatEventDate(user.created)}</small></div></article>)}</div></>}

      {tab === 'events' &&
        (showForm ? (
          <EventForm
            event={editing}
            onSaved={() => {
              setShowForm(false);
              setEditing(null);
              loadEvents();
            }}
            onCancel={() => {
              setShowForm(false);
              setEditing(null);
            }}
          />
        ) : loading ? (
          <p className="empty-note">Loading…</p>
        ) : listError ? null : events.length === 0 ? (
          <p className="empty-note">No events yet. Click "Add event" to create one.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Title</th>
                <th>Type</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.filter(event => !event.seriesId).map((e) => (
                <tr key={e.id}>
                  <td>{formatEventDate(e.date)}</td>
                  <td style={{ color: 'var(--chalk)' }}>{e.title}</td>
                  <td>{e.type}</td>
                  <td>{e.location || '—'}</td>
                  <td className="actions">
                    {e.type === 'class' && <button type="button" className="icon-btn" onClick={() => { setSourceEvent(e); setTab('series'); }}>Make recurring</button>}
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => {
                        setEditing(e);
                        setShowForm(true);
                      }}
                      aria-label="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                    <button type="button" className="icon-btn" onClick={() => deleteEvent(e.id)} aria-label="Delete">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}

      {tab === 'registrations' &&
        (loading ? <p className="empty-note">Loading registrations...</p> : listError ? null : regs.length === 0 ? (
          <p className="empty-note">No registrations yet.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Class / event</th>
                <th>Registration</th>
                <th>Remarks</th>
                <th>Gita pledge</th>
                <th>Account</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {regs.map((r) => (
                <tr key={r.id}>
                  <td style={{ color: 'var(--chalk)' }}>{r.name}</td>
                  <td>{r.email}</td>
                  <td>{r.phone}</td>
                  <td>{r.seriesTitle || (Array.isArray(r.expand?.event) ? r.expand.event : r.expand?.event ? [r.expand.event] : []).map(event => event.title).join(', ') || '—'}</td>
                  <td>{r.registrationKind === 'series' ? 'Whole class' : 'Specific session'}</td>
                  <td style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', maxWidth: 280 }}>{r.remarks || '—'}</td>
                  <td>{r.gitaPledge ? 'Yes' : 'No'}</td>
                  <td>{r.accountConsent ? 'Yes' : 'No'}</td>
                  <td>{formatEventDate(r.created)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}

      {tab === 'questions' &&
        (loading ? <p className="empty-note">Loading questions...</p> : listError ? null : questions.length === 0 ? (
          <p className="empty-note">No questions yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {questions.map((q) => (
              <div key={q.id} className="admin-form" style={{ padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <strong style={{ color: 'var(--chalk)' }}>{q.name || 'Anonymous'}</strong>
                    <span style={{ color: 'var(--subtle)', fontSize: 13 }}> · {q.email}</span>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--subtle)' }}>
                    {q.expand?.event?.title || ''} · {formatEventDate(q.created)}
                  </span>
                </div>
                <p style={{ color: 'var(--subtle)', lineHeight: 1.6, margin: 0 }}>{q.question}</p>
                {q.answered && q.answer ? (
                  <p style={{ color: 'var(--chalk)', lineHeight: 1.6, margin: 0, paddingTop: 8 }}>
                    <strong>Answer:</strong> {q.answer}
                  </p>
                ) : answerFor === q.id ? (
                  <div style={{ display: 'grid', gap: 8 }}>
                    <textarea
                      value={answerText}
                      onChange={(e) => setAnswerText(e.target.value)}
                      rows={3}
                      placeholder="Type your answer…"
                    />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="button button-light" style={{ minHeight: 40 }} onClick={() => submitAnswer(q.id)}>
                        Save answer
                      </button>
                      <button
                        type="button"
                        className="button button-dark"
                        style={{ minHeight: 40 }}
                        onClick={() => {
                          setAnswerFor(null);
                          setAnswerText('');
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button type="button" className="icon-btn" onClick={() => { setAnswerFor(q.id); setAnswerText(q.answer || ''); }}>
                    <Check size={14} /> Answer
                  </button>
                )}
              </div>
            ))}
          </div>
        ))}
    </div>
  );
}
