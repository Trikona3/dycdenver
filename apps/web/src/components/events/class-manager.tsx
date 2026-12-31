import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import type { ClassSeries } from '@/lib/recurring-classes';
import { denverDay, denverInstant, denverClock, seriesSchedule, weekdayNames } from '@/lib/recurring-classes';
import type { EventItem } from '@/lib/events';
import { formatEventDate, formatEventTime } from '@/lib/events';
import { ImagePicker } from '@/components/events/image-picker';
import { uploadFormImage } from '@/lib/admin-request';

type AdminRequest = (data: Record<string, unknown>) => Promise<{ items?: unknown[]; warning?: string }>;

function SeriesForm({ series, onSave, onCancel }: { series: ClassSeries | null; onSave: (data: unknown) => Promise<void>; onCancel: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [skipDates, setSkipDates] = useState<string[]>(series?.excludedDates || []);
  const [skipDate, setSkipDate] = useState('');
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const fd = new FormData(event.currentTarget);
    try {
      const imageUrl = await uploadFormImage(fd, 'classes');
      await onSave({
        title: String(fd.get('title')), type: 'class', summary: String(fd.get('summary') || ''), description: String(fd.get('description') || ''),
        startDate: String(fd.get('startDate')), startTime: String(fd.get('startTime')), durationMinutes: Number(fd.get('durationMinutes')),
        weekdays: fd.getAll('weekdays'), weekInterval: Number(fd.get('weekInterval')), untilDate: String(fd.get('untilDate') || ''),
        excludedDates: skipDates, active: fd.get('active') === 'on',
        location: String(fd.get('location') || ''), locationUrl: String(fd.get('locationUrl') || ''), imageUrl,
        whatsappUrl: String(fd.get('whatsappUrl') || ''), capacity: 0,
      });
    } catch (error) { setError(error instanceof Error ? error.message : 'Could not save this class.'); }
    finally { setBusy(false); }
  }
  return <form className="admin-form class-series-form" onSubmit={submit}>
    <h2>{series?.id ? 'Edit recurring class' : 'Set up a recurring class'}</h2>
    <label>Class name<input name="title" defaultValue={series?.title || ''} maxLength={200} required /></label>
    <label>Short introduction<input name="summary" defaultValue={series?.summary || ''} maxLength={300} /></label>
    <label>Description<textarea name="description" defaultValue={series?.description || ''} rows={3} maxLength={5000} /></label>
    <div className="form-row">
      <label>First date<input name="startDate" type="date" defaultValue={series?.startDate || ''} required /></label>
      <label>Start time · Denver<input name="startTime" type="time" defaultValue={series?.startTime || '18:00'} required /></label>
    </div>
    <div className="form-row">
      <label>Repeats<select name="weekInterval" defaultValue={series?.weekInterval || 1}><option value="1">Every week</option><option value="2">Every other week</option></select></label>
      <label>Duration in minutes<input name="durationMinutes" type="number" min={15} max={720} defaultValue={series?.durationMinutes || 60} required /></label>
    </div>
    <fieldset className="class-weekdays"><legend>Class days</legend>{weekdayNames.map((day, index) => <label key={day}><input name="weekdays" type="checkbox" value={index} defaultChecked={series?.weekdays.includes(String(index))} />{day}</label>)}</fieldset>
    <label>Final date (leave empty for ongoing classes)<input name="untilDate" type="date" defaultValue={series?.untilDate || ''} /></label>
    <div className="class-skips"><label htmlFor="class-skip-date">Skip dates for holidays or breaks</label><div className="member-actions"><input id="class-skip-date" type="date" value={skipDate} onChange={event => setSkipDate(event.target.value)} /><button className="button button-dark" type="button" disabled={!skipDate} onClick={() => { setSkipDates([...new Set([...skipDates, skipDate])].sort()); setSkipDate(''); }}>Add skip date</button></div>
      <small>These dates stay omitted when the schedule extends.</small><div className="class-skip-dates">{skipDates.map(day => <button type="button" key={day} onClick={() => setSkipDates(skipDates.filter(value => value !== day))} aria-label={`Remove skip date ${day}`}>{formatEventDate(denverInstant(day, '12:00'))} ×</button>)}</div>
    </div>
    <div className="form-row"><label>Location<input name="location" defaultValue={series?.location || ''} /></label><label>Location link<input name="locationUrl" type="url" defaultValue={series?.locationUrl || ''} /></label></div>
    <ImagePicker initialUrl={series?.imageUrl} disabled={busy} />
    <label>WhatsApp group invite (optional)<input name="whatsappUrl" type="url" placeholder="https://chat.whatsapp.com/…" defaultValue={series?.whatsappUrl || ''} /><small>Offered after registration. People choose whether to join.</small></label>
    <label className="class-active"><input name="active" type="checkbox" defaultChecked={series?.active ?? true} />Class is active</label>
    <p className="account-hint">All classes are free. The next three months are scheduled automatically. Editing this schedule updates future sessions; individual changes and past sessions are retained.</p>
    {error && <p className="field-error" role="alert">{error}</p>}
    <div className="member-actions"><button className="button button-light" disabled={busy}>{busy ? 'Saving…' : 'Save class'}</button><button type="button" className="button button-dark" disabled={busy} onClick={onCancel}>Cancel</button></div>
  </form>;
}

export function ClassManager({ request, sourceEvent, onSourceComplete }: { request: AdminRequest; sourceEvent?: EventItem | null; onSourceComplete?: () => void }) {
  const [series, setSeries] = useState<ClassSeries[]>([]);
  const [editing, setEditing] = useState<ClassSeries | null | undefined>(() => sourceEvent ? {
    ...sourceEvent, id: '', type: 'class', startDate: denverDay(new Date(sourceEvent.date)), startTime: denverClock(new Date(sourceEvent.date)),
    durationMinutes: Math.max(15, Math.min(720, Math.round((new Date(sourceEvent.endDate || sourceEvent.date).getTime() - new Date(sourceEvent.date).getTime()) / 60000) || 60)),
    weekdays: [String(new Date(`${denverDay(new Date(sourceEvent.date))}T12:00:00Z`).getUTCDay())], weekInterval: 1, untilDate: '', excludedDates: [], active: true,
  } : undefined);
  const [selected, setSelected] = useState<ClassSeries | null>(null);
  const [sessions, setSessions] = useState<EventItem[]>([]);
  const [sessionEdit, setSessionEdit] = useState<EventItem | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  async function load() {
    setLoading(true); setLoadError('');
    try {
      const result = await request({ operation: 'list_series' });
      if (!Array.isArray(result.items)) throw new Error('Classes could not load. Please try again.');
      setSeries(result.items as ClassSeries[]);
    } catch (error) { setLoadError(error instanceof Error ? error.message : 'Classes could not load. Please try again.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(); }, []);
  async function showSessions(item: ClassSeries) {
    setError(''); setBusy(true);
    try { const result = await request({ operation: 'list_events' }); setSessions((result.items as EventItem[]).filter(event => event.seriesId === item.id).sort((a, b) => a.date.localeCompare(b.date))); setSelected(item); }
    catch (error) { setError(error instanceof Error ? error.message : 'Sessions could not load.'); }
    finally { setBusy(false); }
  }
  async function status(event: EventItem) {
    setBusy(true); setError('');
    try { await request({ operation: 'set_session_status', id: event.id, cancelled: !event.cancelled }); if (selected) await showSessions(selected); }
    catch (error) { setError(error instanceof Error ? error.message : 'Could not change this session.'); }
    finally { setBusy(false); }
  }
  async function changeSession(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!sessionEdit) return; const fd = new FormData(event.currentTarget); setBusy(true); setError('');
    try {
      const start = String(fd.get('date')).split('T'); const end = String(fd.get('endDate')).split('T');
      await request({ operation: 'save_event', id: sessionEdit.id, data: { ...sessionEdit, whatsappUrl: sessionEdit.whatsappUrl || '', date: denverInstant(start[0], start[1]), endDate: denverInstant(end[0], end[1]), location: String(fd.get('location') || '') } });
      setSessionEdit(null); if (selected) await showSessions(selected);
    } catch (error) { setError(error instanceof Error ? error.message : 'Could not change this session.'); }
    finally { setBusy(false); }
  }
  return <section className="class-manager">
    {loadError && <p className="field-error" role="alert">{loadError} <button type="button" className="icon-btn" onClick={() => void load()}>Try again</button></p>}
    {error && <p className="field-error" role="alert">{error}</p>}
    {editing !== undefined ? <SeriesForm series={editing} onCancel={() => { setEditing(undefined); onSourceComplete?.(); }} onSave={async data => { const result = await request({ operation: 'save_series', id: editing?.id || undefined, sourceEventId: sourceEvent?.id, data }); setEditing(undefined); setSelected(null); onSourceComplete?.(); await load(); if (result.warning) setError(result.warning); }} /> : selected ? <>
      <div className="member-heading"><div><h2>{selected.title}</h2><p>{seriesSchedule(selected)}</p></div><button type="button" className="button button-dark" onClick={() => { setSelected(null); setSessionEdit(null); }}>All classes</button></div>
      <div className="class-date-tools"><p>Past dates remain in history. Change or skip any future session below.</p>{selected.excludedDates?.length > 0 && <p>Holiday skips: {selected.excludedDates.join(', ')}</p>}<button type="button" className="button button-dark" disabled={busy} onClick={async () => { setBusy(true); setError(''); try { await request({ operation: 'extend_series', id: selected.id }); await showSessions(selected); } catch (error) { setError(error instanceof Error ? error.message : 'Could not refresh the schedule.'); } finally { setBusy(false); } }}>Refresh next three months</button></div>
      {sessionEdit ? <form className="admin-form" onSubmit={changeSession}><h3>Change this session only · Denver time</h3>
        <label>Starts<input name="date" type="datetime-local" defaultValue={`${denverDay(new Date(sessionEdit.date))}T${denverClock(new Date(sessionEdit.date))}`} required /></label>
        <label>Ends<input name="endDate" type="datetime-local" defaultValue={`${denverDay(new Date(sessionEdit.endDate))}T${denverClock(new Date(sessionEdit.endDate))}`} required /></label>
        <label>Location<input name="location" defaultValue={sessionEdit.location} /></label>
        <div className="member-actions"><button className="button button-light" disabled={busy}>Save this session</button><button type="button" className="button button-dark" onClick={() => setSessionEdit(null)}>Cancel</button></div>
      </form> : <div className="member-event-list">{sessions.map(event => <article className="member-event" key={event.id}><div><h3>{formatEventDate(event.date)} · {formatEventTime(event.date)}</h3><p>{event.cancelled ? 'Skipped' : event.isException ? 'Changed for this date' : 'Scheduled'}{event.location ? ` · ${event.location}` : ''}</p></div><div className="member-actions">
        {new Date(event.date).getTime() > Date.now() && <><button className="icon-btn" type="button" disabled={busy} onClick={() => setSessionEdit(event)}>Change</button><button className="icon-btn" type="button" disabled={busy} onClick={() => status(event)}>{event.cancelled ? 'Restore date' : 'Skip date'}</button></>}
      </div></article>)}</div>}
    </> : <>
      <div className="member-actions"><button className="button button-light" type="button" onClick={() => setEditing(null)}>Add recurring class</button></div>
      {loading ? <p>Loading classes…</p> : loadError ? null : !series.length ? <p>No recurring schedules yet. Single class sessions are listed under Events; choose Make recurring there to set up their days, time and holiday dates.</p> : <div className="member-event-list">{series.map(item => <article className="member-event" key={item.id}><div><h2>{item.title}</h2><p>{seriesSchedule(item)}</p><small>{item.active ? 'Active' : 'Paused'} · {(item.excludedDates || []).length} skipped dates</small></div><div className="member-actions"><button type="button" className="icon-btn" onClick={() => setEditing(item)}>Edit schedule</button><button type="button" className="icon-btn" disabled={busy} onClick={() => showSessions(item)}>Manage dates</button><Link to={`/classes/${item.id}`}>View class</Link></div></article>)}</div>}
    </>}
  </section>;
}
