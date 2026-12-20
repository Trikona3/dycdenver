import { apiError } from '@/lib/api.server';

const verifyUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const tokenLifetimeMs = 5 * 60 * 1000;
const redeemedTokens = new Map<string, number>();
const testSecretKeys = new Set([
  '1x0000000000000000000000000000000AA',
  '2x0000000000000000000000000000000AA',
  '3x0000000000000000000000000000000AA',
]);

export async function verifyTurnstile(token: unknown, request: Request): Promise<void> {
  if (typeof token !== 'string' || !token.trim() || token.length > 2048) {
    throw apiError(400, 'Please complete the spam verification.');
  }
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || (process.env.NODE_ENV === 'production' && testSecretKeys.has(secret))) {
    throw apiError(503, 'Spam verification is unavailable. Please try again later.');
  }

  const now = Date.now();
  for (const [usedToken, expiresAt] of redeemedTokens) {
    if (expiresAt <= now) redeemedTokens.delete(usedToken);
  }
  if (redeemedTokens.has(token)) throw apiError(400, 'Please complete a new spam verification.');
  // Reserve before awaiting Cloudflare to reject concurrent reuse in this server.
  redeemedTokens.set(token, now + tokenLifetimeMs);

  try {
    const response = await fetch(verifyUrl, {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw apiError(503, 'Spam verification is unavailable. Please try again.');
    const result = await response.json() as { success?: boolean; hostname?: string };
    if (result.success !== true) throw apiError(400, 'Spam verification failed. Please retry the check.');

    const hostname = new URL(request.url).hostname;
    const allowedHostnames = new Set([hostname]);
    if (process.env.WEBSITE_DOMAIN) {
      const configuredDomain = process.env.WEBSITE_DOMAIN;
      const domain = new URL(configuredDomain.includes('://') ? configuredDomain : `https://${configuredDomain}`).hostname;
      allowedHostnames.add(domain);
      allowedHostnames.add(domain.startsWith('www.') ? domain.slice(4) : `www.${domain}`);
    }
    const localTest = process.env.NODE_ENV !== 'production' && testSecretKeys.has(secret);
    if (!localTest && (!result.hostname || !allowedHostnames.has(result.hostname))) {
      throw apiError(400, 'Spam verification failed. Please retry the check.');
    }
  } catch (error) {
    redeemedTokens.delete(token);
    if (error instanceof Response) throw error;
    throw apiError(503, 'Spam verification is unavailable. Please try again.');
  }
}
