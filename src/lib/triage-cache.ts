import type { TriageResult } from '@/types';

export const CACHE_TTL_MS = 5 * 60 * 1000;
export const CACHE_MAX_ENTRIES = 100;

/** Trimmed, lowercased, repeated whitespace collapsed. */
export function normalizeCacheKey(description: string): string {
  return description.trim().toLowerCase().replace(/\s+/g, ' ');
}

interface Entry {
  value: TriageResult;
  expiresAt: number;
}

/** In-memory cache: TTL plus size limit, oldest entry removed first. `now` is injectable for tests. */
export function createTriageCache(
  now: () => number = Date.now,
  ttlMs: number = CACHE_TTL_MS,
  maxEntries: number = CACHE_MAX_ENTRIES
) {
  // Map keeps insertion order, so the first key is the oldest.
  const entries = new Map<string, Entry>();

  return {
    get(description: string): TriageResult | undefined {
      const key = normalizeCacheKey(description);
      const entry = entries.get(key);
      if (!entry) return undefined;
      if (entry.expiresAt <= now()) {
        entries.delete(key);
        return undefined;
      }
      return entry.value;
    },
    set(description: string, value: TriageResult): void {
      const key = normalizeCacheKey(description);
      entries.delete(key);
      Array.from(entries).forEach(([k, e]) => {
        if (e.expiresAt <= now()) entries.delete(k);
      });
      while (entries.size >= maxEntries) {
        const oldest = entries.keys().next().value;
        if (oldest === undefined) break;
        entries.delete(oldest);
      }
      entries.set(key, { value, expiresAt: now() + ttlMs });
    },
    size(): number {
      return entries.size;
    },
  };
}

export type TriageCache = ReturnType<typeof createTriageCache>;

// Next.js may load this module separately per route, so share one instance via globalThis.
const globalForCache = globalThis as unknown as { __triageCache?: TriageCache };
export const triageCache: TriageCache =
  globalForCache.__triageCache ?? (globalForCache.__triageCache = createTriageCache());
