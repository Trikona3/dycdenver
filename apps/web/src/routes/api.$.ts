import { apiError, withApi } from '@/lib/api.server';
import { identityAction } from '@/lib/identity.server';

/**
 * Unmatched `/api/*` paths answer with JSON instead of React Router's HTML
 * error document. More specific `/api/...` routes always win over this one.
 */
const notFound = withApi(async ({ request }) => new URL(request.url).pathname.startsWith('/api/identity/') ? identityAction(request) : apiError(404, 'Route not found'));

export const loader = notFound;
export const action = notFound;
