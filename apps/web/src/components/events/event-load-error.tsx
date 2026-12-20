import { isRouteErrorResponse, Link } from 'react-router';

export function EventLoadError({ error }: { error: unknown }) {
  const missing = isRouteErrorResponse(error) && error.status === 404;
  return (
    <div className="section-rail events-page" role="alert">
      <h1 className="page-title">{missing ? 'Event not found' : 'Unable to load events'}</h1>
      <p style={{ color: 'var(--subtle)', marginTop: 16, marginBottom: 24 }}>
        {missing
          ? 'This event may have been removed. Please check our other events.'
          : 'We could not load the event details. Please try again shortly.'}
      </p>
      <Link to={missing ? '/events' : '.'} reloadDocument className="button button-light">
        {missing ? 'See all events' : 'Try again'}
      </Link>
    </div>
  );
}
