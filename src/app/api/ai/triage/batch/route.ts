import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { triageWithCache } from '@/lib/groq';
import { batchTriageInputSchema } from '@/lib/triage-schemas';
import { normalizeCacheKey } from '@/lib/triage-cache';
import type { BatchTriageItem } from '@/types';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid JSON body' },
      { status: 400 }
    );
  }

  const parsed = batchTriageInputSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors;
    return NextResponse.json(
      {
        success: false,
        error: fieldErrors.descriptions?.[0] ?? 'Invalid request',
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const descriptions = parsed.data.descriptions;

  // One triage per unique description (same normalization as the cache key).
  const unique = new Map<string, Promise<BatchTriageItem>>();
  for (const description of descriptions) {
    const key = normalizeCacheKey(description);
    if (unique.has(key)) continue;
    unique.set(
      key,
      triageWithCache(description).then(
        (data): BatchTriageItem => ({ success: true, data }),
        (error: unknown): BatchTriageItem => {
          console.error('Batch triage item failed:', error);
          return { success: false, error: 'Triage failed' };
        }
      )
    );
  }

  const settled = new Map<string, BatchTriageItem>();
  for (const [key, promise] of Array.from(unique)) settled.set(key, await promise);

  // A repeated description did not trigger its own call, so report it as cached.
  const seen = new Set<string>();
  const data: BatchTriageItem[] = descriptions.map((description) => {
    const key = normalizeCacheKey(description);
    const item = settled.get(key)!;
    const repeat = seen.has(key);
    seen.add(key);
    return repeat && item.success
      ? { success: true, data: { ...item.data, cached: true } }
      : item;
  });

  return NextResponse.json({ success: true, data });
}
