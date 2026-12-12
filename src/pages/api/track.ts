import type { APIRoute } from 'astro';
import { record } from '../../lib/metrics';
import { isValidSession, SESSION_COOKIE } from '../../lib/metrics/auth';

export const prerender = false;

/** Receives page views and CV downloads from src/scripts/main.ts. Always answers 204. */
export const POST: APIRoute = async ({ request, clientAddress, cookies }) => {
  const done = new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return done;
  // the owner's own visits are not counted while signed in to /admin
  if (isValidSession(cookies.get(SESSION_COOKIE)?.value)) return done;
  try {
    const body = await request.text();
    if (body.length > 2000) return done;
    const event: unknown = JSON.parse(body);
    if (event && typeof event === 'object') await record(event as Record<string, unknown>, request, clientAddress);
  } catch (err) {
    if (!(err instanceof SyntaxError)) console.error('track:', err);
  }
  return done;
};
