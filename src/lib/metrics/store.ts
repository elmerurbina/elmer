import { getSecret } from 'astro:env/server';

/**
 * Minimal Redis client over HTTP (Upstash REST API). In `npm run dev`, without
 * credentials, an in-memory stand-in is used, so counts reset on restart.
 */
export type Command = (string | number)[];
export type Store = (commands: Command[]) => Promise<unknown[]>;

const url = () => getSecret('KV_REST_API_URL') ?? getSecret('UPSTASH_REDIS_REST_URL');
export const storeToken = () => getSecret('KV_REST_API_TOKEN') ?? getSecret('UPSTASH_REDIS_REST_TOKEN');

/** The configured store, or null when the site has no database yet. */
export function getStore(): Store | null {
  const base = url();
  const token = storeToken();
  if (base && token) {
    return async (commands) => {
      const res = await fetch(`${base.replace(/\/$/, '')}/pipeline`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(commands),
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`Metrics store answered ${res.status}`);
      const rows = (await res.json()) as { result?: unknown; error?: string }[];
      const failed = rows.find((r) => r.error);
      if (failed) throw new Error(`Metrics store: ${failed.error}`);
      return rows.map((r) => r.result);
    };
  }
  return import.meta.env.DEV ? memoryStore : null;
}

const hashes = new Map<string, Map<string, string>>();
const sets = new Map<string, Set<string>>();
const counters = new Map<string, number>();

const memoryStore: Store = async (commands) =>
  commands.map(([name, ...rest]) => {
    const [key, ...args] = rest.map(String);
    const hash = () => hashes.get(key) ?? hashes.set(key, new Map()).get(key)!;
    switch (name) {
      case 'HINCRBY': {
        const n = Number(hash().get(args[0]) ?? 0) + Number(args[1]);
        hash().set(args[0], String(n));
        return n;
      }
      case 'HSETNX':
        if (!hash().has(args[0])) hash().set(args[0], args[1]);
        return 1;
      case 'HGETALL':
        return [...hash().entries()].flat();
      case 'PFADD':
        (sets.get(key) ?? sets.set(key, new Set()).get(key)!).add(args[0]);
        return 1;
      case 'PFCOUNT':
        return new Set([key, ...args].flatMap((k) => [...(sets.get(k) ?? [])])).size;
      case 'INCR':
        counters.set(key, (counters.get(key) ?? 0) + 1);
        return counters.get(key);
      case 'EXPIRE':
        setTimeout(() => counters.delete(key), Number(args[0]) * 1000).unref?.();
        return 1;
      default:
        throw new Error(`Unsupported command: ${name}`);
    }
  });
