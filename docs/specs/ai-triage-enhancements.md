# AI Triage Enhancements Specification

> Version: 0.1.0
> Status: Draft
> Created: 2026-12-15
> Stack: api, ui (no database)

## Overview

### Purpose

Make the existing AI triage feature reliable and more useful: validated input and output, cached answers, a confidence score, a history of results and batch triage.

### Background

`POST /api/ai/triage` and the `/ai-triage` page already work for a single request. Today:

- The route checks input by hand instead of with zod, which is the team convention.
- Malformed JSON in the request body returns 500 instead of 400.
- `src/lib/groq.ts` casts the model's JSON to `TriageResult` without checking it.
- The same description always triggers a new Groq call.

### Goals

- Validate everything that enters the API and everything the model returns.
- Answer repeated descriptions from a cache.
- Show how confident the model is.
- Let the user review earlier results and triage up to 10 descriptions at once.

### Non-Goals

- Database or any persistence across page reloads or server restarts.
- Inline triage in the Service Requests table (CLA-6, Session 6).
- Zod validation on the other API routes (rest of CLA-5).
- **Session 10 deliberate vulnerabilities in `src/app/api/ai/triage/route.ts`: the missing rate limiting and the verbose 500 response stay exactly as they are.**

## Functional Requirements

| ID | Requirement |
|----|-------------|
| FR-1 | `description` is trimmed and must have 1 to 5000 characters. Invalid input or malformed JSON returns 400. |
| FR-2 | Model output is validated with zod, including allowed categories, priorities and skill levels. Invalid output returns 502 and is never cached. |
| FR-3 | `confidence` is an integer from 0 to 100. |
| FR-4 | Results are cached in memory for 5 minutes, up to 100 entries; the oldest entry is removed first. |
| FR-5 | The cache key is the description trimmed, lowercased and with repeated whitespace collapsed. |
| FR-6 | Each result says whether it came from the cache (`cached`). |
| FR-7 | `POST /api/ai/triage/batch` accepts 1 to 10 descriptions and returns results in the same order. |
| FR-8 | One failed item does not fail the batch. Repeated descriptions in a batch cause one Groq call. |
| FR-9 | The page shows a confidence badge with text, not only colour: High (80+), Medium (50 to 79), Low (under 50). |
| FR-10 | The page keeps the last 10 results in client state and lets the user open them again. |
| FR-11 | The page has a batch mode: one description per line, with a counter and the limit of 10. |

## Technical Design

### Data flow

```
page -> route (zod input) -> triageWithCache -> cache hit  -> result (cached: true)
                                             -> cache miss -> Groq -> zod output -> store -> result
```

### API

`POST /api/ai/triage`

```jsonc
// Request
{ "description": "Water leak in server room" }
// 200
{ "success": true, "data": { "category": "plumbing", "priority": "emergency", "skillLevel": "senior",
  "suggestedResponse": "...", "reasoning": "...", "confidence": 92, "cached": false } }
// 400 (fieldErrors is an optional addition to the envelope)
{ "success": false, "error": "Description is required", "fieldErrors": { "description": ["Description is required"] } }
// 502
{ "success": false, "error": "The AI returned an invalid response. Please try again." }
```

`POST /api/ai/triage/batch`

```jsonc
// Request
{ "descriptions": ["...", "..."] }
// 200, one entry per description
{ "success": true, "data": [ { "success": true, "data": { } }, { "success": false, "error": "Triage failed" } ] }
```

The batch route is new code, so it returns generic error messages and logs the details on the server.

### Files

| File | Change |
|------|--------|
| `src/lib/triage-schemas.ts` | New: zod schemas for input, batch input and model output |
| `src/lib/triage-cache.ts` | New: key normalization, TTL and size limit |
| `src/lib/groq.ts` | Ask for `confidence`, validate the output, add `triageWithCache` |
| `src/types/index.ts` | Add `confidence` and `cached` |
| `src/app/api/ai/triage/route.ts` | zod input, 400 for bad JSON, 502 for bad output; final `catch` unchanged |
| `src/app/api/ai/triage/batch/route.ts` | New endpoint |
| `src/components/triage/TriageResultCard.tsx` | New: result and confidence badge, extracted from the page |
| `src/components/triage/TriageHistory.tsx` | New: history list |
| `src/app/ai-triage/page.tsx` | Use the components, add batch mode |

### Cache options considered

| Option | For | Against |
|--------|-----|---------|
| **In-memory `Map` (chosen)** | No dependencies, enough for the exercise | Lost on restart, not shared between server instances |
| Next.js `unstable_cache` | Built in, survives more than one request cycle | Unstable API, harder to show hits and to skip invalid output |
| Redis or similar | Shared and durable | New service and credentials for a demo |

## Implementation Plan

1. **API foundation:** types, schemas, cache, `groq.ts`, single route.
2. **Batch endpoint.**
3. **UI:** confidence badge, history, batch mode.
4. **Verification and `/ReviewCode`.**

## Verification

No test framework is installed, so checks are manual or scripted:

- Same description twice, then again with different case and spacing: second and third answers have `cached: true`.
- Empty, whitespace-only, non-text, over 5000 characters and malformed JSON: 400.
- Batch with 0 and 11 items: 400. Batch with duplicates: correct order, one Groq call per unique description.
- Cache expiry and size limit, with a simulated clock.
- Model output with a missing field or an unknown category: rejected and not cached.
- Deliberate vulnerabilities unchanged in the diff; `npm run lint` and `npm run build` pass.

## Risks

| Risk | Mitigation |
|------|------------|
| Confidence is the model's own estimate, not a measured probability | Label it as an AI estimate |
| Batch multiplies Groq usage, and there is no rate limiting | Limit of 10, duplicates removed, cache |
| Groq retires models: `llama-3.1-8b-instant` returned 404 on 2026-12-15 | Replaced with `openai/gpt-oss-20b`; the name is one constant in `groq.ts` |

## References

- `exercises/session-5/exercise-2-implement.md`
- `docs/session-5-linear-prep.md` (asks for confidence 0 to 1; this spec follows the exercise: 0 to 100)
