/**
 * Groq AI Client for Service Request Triage
 *
 * This module integrates with Groq's free-tier API using openai/gpt-oss-20b
 * to automatically categorize and prioritize service requests.
 *
 * ⭐ SESSION 5 EXERCISE: Students will implement the triageServiceRequest function
 * using the /ImplementFeature workflow command.
 *
 * Setup:
 * 1. Sign up at https://console.groq.com (free, no credit card)
 * 2. Create an API key
 * 3. Add to .env.local: GROQ_API_KEY=gsk_...
 */

import Groq from 'groq-sdk';
import { TriageResult, TriageResponse } from '@/types';
import { triageOutputSchema } from '@/lib/triage-schemas';
import { triageCache } from '@/lib/triage-cache';

// Groq retires models now and then (llama-3.1-8b-instant returned 404 on 2026-12-15).
const TRIAGE_MODEL = 'openai/gpt-oss-20b';

/** The model's answer was missing, unparsable or failed validation. Routes map this to 502. */
export class TriageOutputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TriageOutputError';
  }
}

let groqClient: Groq | null = null;

function getGroqClient(): Groq {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error(
        'GROQ_API_KEY not set. Get your free key at https://console.groq.com'
      );
    }
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
}

/**
 * Triage a service request using AI
 *
 * Takes a service request description and returns:
 * - category: electrical, plumbing, hvac, structural, safety, general
 * - priority: emergency, urgent, routine, low
 * - skillLevel: junior, mid, senior, specialist
 * - suggestedResponse: Customer-friendly acknowledgment
 * - reasoning: Why the AI made this categorization
 * - confidence: integer 0-100, the model's own estimate
 *
 * Uses Groq's openai/gpt-oss-20b. Output is validated with zod; invalid output
 * throws TriageOutputError.
 */
export async function triageServiceRequest(
  description: string
): Promise<TriageResult> {
  const groq = getGroqClient();

  let content: string | null | undefined;
  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `You are a field service triage assistant for a facilities management company. Analyze incoming service requests and classify them.

Return a JSON object with these fields:
- "category": one of "electrical", "plumbing", "hvac", "structural", "safety", "general"
- "priority": one of "emergency" (immediate danger/code violation), "urgent" (affects operations, needs same-day), "routine" (scheduled maintenance ok), "low" (can be planned)
- "skillLevel": one of "junior" (basic tasks), "mid" (standard repairs), "senior" (complex diagnostics), "specialist" (licensed/certified required)
- "suggestedResponse": A professional, empathetic customer acknowledgment message (2-3 sentences)
- "reasoning": Brief explanation of why you chose this categorization (1-2 sentences)
- "confidence": integer from 0 to 100, how confident you are in this categorization

Consider safety implications, code compliance, business impact, and technical complexity.`,
        },
        {
          role: 'user',
          content: `Triage this service request:\n\n${description}`,
        },
      ],
      model: TRIAGE_MODEL,
      temperature: 0.3,
      // gpt-oss is a reasoning model: reasoning tokens count towards max_tokens
      max_tokens: 2000,
      reasoning_effort: 'low',
      response_format: { type: 'json_object' },
    });
    content = completion.choices[0]?.message?.content;
  } catch (error: unknown) {
    // Groq answers 400 json_validate_failed when the model produced bad JSON
    if (
      error instanceof Groq.APIError &&
      error.status === 400 &&
      JSON.stringify(error.error ?? '').includes('json_validate_failed')
    ) {
      throw new TriageOutputError('Groq could not produce valid JSON');
    }
    throw error;
  }

  if (!content) {
    throw new TriageOutputError('Empty response from AI model');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new TriageOutputError('AI response is not valid JSON');
  }

  const validated = triageOutputSchema.safeParse(parsed);
  if (!validated.success) {
    throw new TriageOutputError(
      `AI response failed validation: ${JSON.stringify(validated.error.issues.map((i) => i.path.join('.')))}`
    );
  }
  return validated.data;
}

/**
 * Triage with an in-memory cache. Only validated results are stored
 * (triageServiceRequest throws before we reach `set` otherwise).
 */
export async function triageWithCache(
  description: string
): Promise<TriageResponse> {
  const hit = triageCache.get(description);
  if (hit) return { ...hit, cached: true };

  const result = await triageServiceRequest(description);
  triageCache.set(description, result);
  return { ...result, cached: false };
}
