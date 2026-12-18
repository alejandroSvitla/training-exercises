import { NextRequest, NextResponse } from 'next/server';
import { triageWithCache, TriageOutputError } from '@/lib/groq';
import { triageInputSchema } from '@/lib/triage-schemas';
import { z } from 'zod';

// ⚠️ DELIBERATE VULNERABILITY — Session 10 Security Exercise
// No rate limiting on this endpoint. An attacker could exhaust
// the Groq API quota with rapid requests.

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON body' },
        { status: 400 }
      );
    }

    const parsed = triageInputSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors = z.flattenError(parsed.error).fieldErrors;
      return NextResponse.json(
        {
          success: false,
          error: fieldErrors.description?.[0] ?? 'Invalid request',
          fieldErrors,
        },
        { status: 400 }
      );
    }

    let result;
    try {
      result = await triageWithCache(parsed.data.description);
    } catch (error: unknown) {
      if (error instanceof TriageOutputError) {
        console.error('Triage invalid model output:', error.message);
        return NextResponse.json(
          {
            success: false,
            error: 'The AI returned an invalid response. Please try again.',
          },
          { status: 502 }
        );
      }
      throw error;
    }

    return NextResponse.json({ success: true, data: result });
  } catch (error: unknown) {
    // ⚠️ DELIBERATE VULNERABILITY — Session 10 Security Exercise
    // Verbose error messages expose internal details (stack traces, API keys in errors)
    const message = error instanceof Error ? error.message : 'Unknown error';
    const stack = error instanceof Error ? error.stack : undefined;
    
    console.error('Triage error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: message,
        // ⚠️ Exposing stack trace to client
        debug: process.env.NODE_ENV === 'development' ? stack : undefined,
      },
      { status: 500 }
    );
  }
}
