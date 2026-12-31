import { compare, hash, truncates } from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cloudflare } from './cloudflare-runtime.server';
import { apiError, json, readJsonBody } from './api.server';
import { clientIdentifier } from './rate-limit.server';
import { sendEmail } from './transactional-email.server';

type UserRow = { id: string; email: string; name: string; role: 'member' | 'admin'; verified: number; password_hash: string; session_version: number; created: string; updated: string };
export type Account = { id: string; email: string; name: string; role: 'member' | 'admin'; verified: boolean; collectionName: string; created: string; updated: string };
const publicUser = (user: UserRow): Account => ({ id: user.id, email: user.email, name: user.name, role: user.role, verified: Boolean(user.verified), collectionName: 'users', created: user.created, updated: user.updated });
const issuer = 'om-yoga-denver';
function signingKey() { const secret = cloudflare().AUTH_SECRET; if (!secret || secret.length < 32) throw new Error('Account signing secret is unavailable'); return new TextEncoder().encode(secret); }
async function session(user: UserRow) {
  const token = await new SignJWT({ version: user.session_version }).setProtectedHeader({ alg: 'HS256' }).setSubject(user.id).setIssuer(issuer).setAudience('website').setIssuedAt().setExpirationTime('7d').sign(signingKey());
  return { token, record: publicUser(user) };
}
export async function authenticatedUser(request: Request, supplied?: string | null): Promise<Account | null> {
  const token = supplied || request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  let payload;
  try { payload = (await jwtVerify(token, signingKey(), { algorithms: ['HS256'], issuer, audience: 'website' })).payload; } catch { return null; }
  if (typeof payload.sub !== 'string' || !/^[a-z0-9]{15}$/.test(payload.sub)) return null;
  const user = await cloudflare().SUBMISSIONS.prepare('SELECT * FROM users WHERE id = ?').bind(payload.sub).first<UserRow>();
  return user && user.session_version === payload.version ? publicUser(user) : null;
}
export async function createUser(input: { email: string; name: string; password: string }): Promise<Account> {
  if (input.password.length < 12 || truncates(input.password)) throw new Error('Use a password of at least 12 characters and at most 72 UTF-8 bytes.');
  const now = new Date().toISOString(); const id = crypto.randomUUID().replaceAll('-', '').slice(0, 15);
  await cloudflare().SUBMISSIONS.prepare('INSERT INTO users(id,email,name,password_hash,role,verified,session_version,created,updated) VALUES(?,?,?,?,?,?,?,?,?)')
    .bind(id, input.email.trim().toLowerCase(), input.name, await hash(input.password, 12), 'member', 0, 1, now, now).run();
  return { id, email: input.email.trim().toLowerCase(), name: input.name, role: 'member', verified: false, collectionName: 'users', created: now, updated: now };
}
export async function consumeIdentityLimit(key: string, maximum: number, seconds: number): Promise<boolean> {
  const now = Math.floor(Date.now() / 1000);
  const row = await cloudflare().SUBMISSIONS.prepare('INSERT INTO auth_limits(key,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts = CASE WHEN expires_at <= ? THEN 1 ELSE attempts + 1 END, expires_at = CASE WHEN expires_at <= ? THEN excluded.expires_at ELSE expires_at END RETURNING attempts')
    .bind(key, now + seconds, now, now).first<{ attempts: number }>();
  return Boolean(row && row.attempts <= maximum);
}
async function tokenHash(value: string): Promise<string> { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))), byte => byte.toString(16).padStart(2, '0')).join(''); }
async function requestAccountEmail(email: string, purpose: 'reset' | 'verify'): Promise<void> {
  // Check delivery availability before the account lookup, including unknown addresses.
  const env = cloudflare(); if (!env.EMAIL || !env.MAIL_FROM) throw new Error('Account email is unavailable.');
  const user = await env.SUBMISSIONS.prepare('SELECT id FROM users WHERE email = ? COLLATE NOCASE').bind(email.trim()).first<{ id: string }>();
  if (!user) return;
  const token = crypto.randomUUID().replaceAll('-', '') + crypto.randomUUID().replaceAll('-', '');
  const digest = await tokenHash(token); const now = new Date().toISOString();
  await env.SUBMISSIONS.prepare('INSERT INTO account_tokens(token_hash,user_id,purpose,expires_at,created) VALUES(?,?,?,?,?)').bind(digest, user.id, purpose, Date.now() + 30 * 60000, now).run();
  const link = `https://${env.WEBSITE_DOMAIN || 'dycdenver.org'}/account-action?purpose=${purpose}&token=${encodeURIComponent(token)}`;
  try { await sendEmail(email.trim(), purpose === 'reset' ? 'Reset your Om Yoga Denver password' : 'Verify your Om Yoga Denver email', `Use this link within 30 minutes:\n\n${link}\n\nIf you did not request this, you can ignore this email.`); }
  catch (error) { await env.SUBMISSIONS.prepare('DELETE FROM account_tokens WHERE token_hash = ?').bind(digest).run(); throw error; }
}
export async function identityAction(request: Request): Promise<Response> {
  if (request.method !== 'POST') return apiError(405, 'Method not allowed');
  const path = new URL(request.url).pathname;
  const operation = path.split('/').at(-1);
  const supported = new Set(['auth-with-password', 'auth-refresh', 'request-password-reset', 'request-verification', 'confirm-password-reset', 'confirm-verification']);
  if (!path.startsWith('/api/identity/api/collections/users/') || !operation || !supported.has(operation)) return apiError(404, 'Route not found');
  const limit = operation === 'auth-refresh' ? 100 : operation.startsWith('request-') ? 5 : 20;
  if (!await consumeIdentityLimit(`${operation}:${clientIdentifier(request)}`, limit, operation.startsWith('request-') ? 3600 : 600)) return apiError(429, 'Too many requests. Please try again later.');
  const data = operation === 'auth-refresh' ? {} : await readJsonBody<Record<string, unknown>>(request);
  const db = cloudflare().SUBMISSIONS;
  if (operation === 'auth-with-password') {
    const email = typeof data.identity === 'string' ? data.identity.trim().toLowerCase() : '';
    const password = typeof data.password === 'string' ? data.password : '';
    if (email.length > 254 || password.length > 256) return apiError(400, 'Check your email and password.');
    const user = await db.prepare('SELECT * FROM users WHERE email = ? COLLATE NOCASE').bind(email).first<UserRow>();
    if (!user || !await compare(password, user.password_hash)) return apiError(400, 'Check your email and password.');
    return json(await session(user));
  }
  if (operation === 'auth-refresh') {
    const user = await authenticatedUser(request);
    if (!user) return apiError(401, 'Please sign in again.');
    return json(await session((await db.prepare('SELECT * FROM users WHERE id = ?').bind(user.id).first<UserRow>())!));
  }
  if (operation.startsWith('request-')) {
    if (typeof data.email !== 'string' || data.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return apiError(400, 'Enter a valid email address.');
    try { await requestAccountEmail(data.email, operation === 'request-verification' ? 'verify' : 'reset'); }
    catch { return apiError(503, 'Account email is not available yet. Please contact info@dycdenver.org.'); }
    return json({ ok: true });
  }
  const purpose = operation === 'confirm-password-reset' ? 'reset' : 'verify';
  if (typeof data.token !== 'string' || !/^[a-f0-9]{64}$/.test(data.token)) return apiError(400, 'This link is invalid or has expired.');
  let passwordHash = '';
  if (purpose === 'reset') {
    if (typeof data.password !== 'string' || data.password.length < 12 || data.password.length > 256 || truncates(data.password) || data.password !== data.passwordConfirm) return apiError(400, 'Use matching passwords of at least 12 characters and at most 72 UTF-8 bytes.');
    passwordHash = await hash(data.password, 12);
  }
  const token = await db.prepare('DELETE FROM account_tokens WHERE token_hash = ? AND purpose = ? AND expires_at > ? RETURNING user_id').bind(await tokenHash(data.token), purpose, Date.now()).first<{ user_id: string }>();
  if (!token) return apiError(400, 'This link is invalid or has expired.');
  if (purpose === 'reset') await db.prepare('UPDATE users SET password_hash = ?, session_version = session_version + 1, updated = ? WHERE id = ?').bind(passwordHash, new Date().toISOString(), token.user_id).run();
  else await db.prepare('UPDATE users SET verified = 1, updated = ? WHERE id = ?').bind(new Date().toISOString(), token.user_id).run();
  return json({ ok: true });
}
