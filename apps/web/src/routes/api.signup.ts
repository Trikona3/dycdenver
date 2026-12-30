import { ClientResponseError } from 'pocketbase';
import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { createUser, consumeIdentityLimit } from '@/lib/identity.server';
import { clientIdentifier, createRateLimiter } from '@/lib/rate-limit.server';
import { signupSchema } from '@/lib/signup-validation';
import { verifyTurnstile } from '@/lib/turnstile.server';

const allowSignup = createRateLimiter({ maxRequests: 5, windowSeconds: 3600 });

const signup = withApi(async ({ request }) => {
  if (request.method !== 'POST') return apiError(405, 'Method not allowed');
  if (!await allowSignup(clientIdentifier(request))) {
    return json({ error: 'Too many account requests. Please try again later.' }, {
      status: 429, headers: { 'Retry-After': '3600' },
    });
  }
  const parsed = signupSchema.safeParse(await readJsonBody(request));
  if (!parsed.success) return apiError(400, parsed.error.issues[0]?.message || 'Check your account details.');
  await verifyTurnstile(parsed.data.turnstileToken, request);
  if (!await consumeIdentityLimit(`signup:${clientIdentifier(request)}`, 5, 3600)) return apiError(429, 'Too many account requests. Please try again later.');

  const { name, email, password, passwordConfirm } = parsed.data;
  try {
    // Use public collection rules. Role and verification status are never
    // taken from the caller; creating an account does not register an event.
    await createUser({ name, email, password });
  } catch (error) {
    if (error instanceof ClientResponseError && error.status === 429) {
      return apiError(429, 'Too many account requests. Please try again later.');
    }
    // Do not return or log backend request data containing passwords, or reveal
    // whether the address belongs to an existing account.
    return apiError(400, 'Could not create an account with these details. If you already have an account, sign in instead. Otherwise, check your details or try again later.');
  }
  return json({ ok: true }, { status: 201 });
});

export const action = signup;
export const loader = signup;
