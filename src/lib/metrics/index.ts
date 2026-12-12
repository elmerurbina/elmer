import { createHmac } from 'node:crypto';
import { projects } from '../../data/projects';
import { getStore, storeToken, type Command } from './store';

/**
 * Visit metrics. Only daily totals are stored: no cookies for visitors, no IP
 * addresses. Unique visitors are estimated with a HyperLogLog fed with a keyed
 * hash of IP + browser, which cannot be read back.
 *
 *   m:day:<date>  hash  v (views), p:<path>, r:<referrer>, c:<country>, d:<device>, cv:<lang>
 *   m:uv:<date>   HLL   visitors of the day
 *   m:all, m:uv:all     all-time totals
 */
const KEEP_SECONDS = 60 * 60 * 24 * 400;
const DIRECT = 'Direct';

const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Managua' });
/** Calendar days in Nicaragua, oldest first, ending today. */
function lastDays(n: number): string[] {
  const today = Date.parse(`${dayFormat.format(new Date())}T00:00:00Z`);
  return Array.from({ length: n }, (_, i) => new Date(today - (n - 1 - i) * 86_400_000).toISOString().slice(0, 10));
}

/** Only real pages are counted, so nobody can fill the store with made-up paths. */
const pages = new Set(['/', ...projects.map((p) => `/projects/${p.slug}`)].flatMap((p) => [p, p === '/' ? '/es' : `/es${p}`]));
const normalise = (path: string) => path.replace(/\/+$/, '') || '/';

const BOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|facebookexternalhit|monitor|curl|python|wget/i;
const device = (ua: string) => (/iPad|Tablet/i.test(ua) ? 'Tablet' : /Mobi|Android/i.test(ua) ? 'Mobile' : 'Desktop');

function referrer(raw: unknown, ownHost: string): string {
  try {
    const host = new URL(String(raw)).hostname.replace(/^www\./, '').slice(0, 80);
    return !host || host === ownHost.replace(/^www\./, '') ? DIRECT : host;
  } catch {
    return DIRECT;
  }
}

const visitorHash = (ip: string, ua: string) => createHmac('sha256', storeToken() ?? 'dev').update(`${ip}|${ua}`).digest('hex').slice(0, 32);

/** True when `key` was used more than `limit` times within the window. */
export async function overLimit(name: string, ip: string, limit: number, seconds: number): Promise<boolean> {
  const store = getStore();
  if (!store) return false;
  const key = `m:rl:${name}:${visitorHash(ip, '')}`;
  const [count] = await store([
    ['INCR', key],
    ['EXPIRE', key, seconds, 'NX'],
  ]);
  return Number(count) > limit;
}

export async function record(event: Record<string, unknown>, request: Request, ip: string): Promise<void> {
  const store = getStore();
  const ua = request.headers.get('user-agent') ?? '';
  if (!store || !ua || BOTS.test(ua)) return;

  const day = `m:day:${lastDays(1)[0]}`;
  const fields: string[] = [];
  if (event.type === 'cv' && (event.lang === 'en' || event.lang === 'es')) {
    fields.push(`cv:${event.lang}`);
  } else if (event.type === 'view') {
    const path = normalise(String(event.path));
    if (!pages.has(path)) return;
    fields.push('v', `p:${path}`);
    // first page of the visit: where it came from
    if (event.entry === true) {
      const country = request.headers.get('x-vercel-ip-country') ?? '';
      fields.push(`r:${referrer(event.referrer, new URL(request.url).hostname)}`, `d:${device(ua)}`, `c:${/^[A-Z]{2}$/.test(country) ? country : '??'}`);
    }
  } else return;

  if (await overLimit('track', ip, 60, 60)) return;

  const commands: Command[] = fields.map((f) => ['HINCRBY', day, f, 1]);
  commands.push(['EXPIRE', day, KEEP_SECONDS]);
  if (event.type === 'view') {
    const uv = day.replace('m:day:', 'm:uv:');
    const id = visitorHash(ip, ua);
    commands.push(
      ['PFADD', uv, id],
      ['EXPIRE', uv, KEEP_SECONDS],
      ['PFADD', 'm:uv:all', id],
      ['HINCRBY', 'm:all', 'v', 1],
      ['HSETNX', 'm:all', 'since', lastDays(1)[0]],
    );
  }
  await store(commands);
}

export type Ranked = { label: string; count: number }[];
export type Report = {
  days: { date: string; views: number; visitors: number }[];
  visitors: number;
  views: number;
  cv: number;
  allTime: { visitors: number; views: number; since: string | null };
  pages: Ranked;
  referrers: Ranked;
  countries: Ranked;
  devices: Ranked;
};

const toHash = (flat: unknown): Record<string, string> => {
  const list = (flat as string[] | null) ?? [];
  return Object.fromEntries(Array.from({ length: list.length / 2 }, (_, i) => [list[i * 2], String(list[i * 2 + 1])]));
};

export async function report(range: number): Promise<Report> {
  const store = getStore();
  if (!store) throw new Error('No metrics store configured');
  const dates = lastDays(range);
  const uvKeys = dates.map((d) => `m:uv:${d}`);
  const rows = await store([
    ...dates.map((d): Command => ['HGETALL', `m:day:${d}`]),
    ...uvKeys.map((k): Command => ['PFCOUNT', k]),
    ['PFCOUNT', ...uvKeys],
    ['PFCOUNT', 'm:uv:all'],
    ['HGETALL', 'm:all'],
  ]);
  const hashes = rows.slice(0, range).map(toHash);
  const all = toHash(rows[range * 2 + 2]);

  const ranked = (prefix: string, name = (k: string) => k): Ranked => {
    const totals = new Map<string, number>();
    for (const h of hashes)
      for (const [k, v] of Object.entries(h))
        if (k.startsWith(prefix)) totals.set(k.slice(prefix.length), (totals.get(k.slice(prefix.length)) ?? 0) + Number(v));
    return [...totals].map(([k, count]) => ({ label: name(k), count })).sort((a, b) => b.count - a.count);
  };
  const regions = new Intl.DisplayNames(['en'], { type: 'region' });
  const days = dates.map((date, i) => ({ date, views: Number(hashes[i].v ?? 0), visitors: Number(rows[range + i] ?? 0) }));

  return {
    days,
    visitors: Number(rows[range * 2] ?? 0),
    views: days.reduce((n, d) => n + d.views, 0),
    cv: ranked('cv:').reduce((n, r) => n + r.count, 0),
    allTime: { visitors: Number(rows[range * 2 + 1] ?? 0), views: Number(all.v ?? 0), since: all.since ?? null },
    pages: ranked('p:'),
    referrers: ranked('r:'),
    countries: ranked('c:', (c) => (c === '??' ? 'Unknown' : (regions.of(c) ?? c))),
    devices: ranked('d:'),
  };
}
