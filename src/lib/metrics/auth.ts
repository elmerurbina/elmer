import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { getSecret } from 'astro:env/server';

/** Admin session: a signed, expiring cookie. Changing ADMIN_PASSWORD ends every session. */
export const SESSION_COOKIE = 'admin_session';
export const SESSION_SECONDS = 60 * 60 * 24 * 30;

const password = () => getSecret('ADMIN_PASSWORD') || null;
export const hasPassword = () => password() !== null;

const digest = (s: string) => createHash('sha256').update(s).digest();
const sign = (expires: string, key: string) => createHmac('sha256', key).update(`admin:${expires}`).digest('hex');

export function checkPassword(attempt: string): boolean {
  const real = password();
  return real !== null && timingSafeEqual(digest(attempt), digest(real));
}

export function createSession(): string {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires, password()!)}`;
}

export function isValidSession(value: string | undefined): boolean {
  const key = password();
  if (!key || !value) return false;
  const [expires, signature] = value.split('.');
  if (!expires || !signature || !(Number(expires) > Date.now())) return false;
  return timingSafeEqual(digest(signature), digest(sign(expires, key)));
}
