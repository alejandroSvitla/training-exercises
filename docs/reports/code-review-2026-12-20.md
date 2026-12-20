# Code Review: src/app/api/service-requests/route.ts

- **Files reviewed:** `src/app/api/service-requests/route.ts` (117 lines). Context read: `src/lib/service-request-schemas.ts`, `src/lib/service-request-store.ts`, `src/app/api/service-requests/[id]/route.ts`, `next.config.mjs`, and a grep of `src/` for HTML sinks. There is no `middleware.ts`.
- **Lines analyzed:** about 117 in the target, about 190 including context
- **Reviewer agent:** reviewer (independent second opinion)
- **Date:** 2026-12-20
- **Focus:** security

## Verdict: BLOCK

One Critical finding is present, so the code cannot be approved. The Critical and two High findings sit inside blocks marked "DELIBERATE VULNERABILITY" (Session 10 training material). They are reported as findings and have not been changed. Treat the BLOCK as applying to any production use. Inside the exercise, these findings are the expected result.

| Critical | High | Medium | Low |
|---|---|---|---|
| 1 | 2 | 3 | 4 |

## Findings

### CR-01 Critical: No authentication or authorization (deliberate)
- **Location:** `route.ts:14-15` (comment), applies to `GET` at line 17 and `POST` at line 69. `middleware.ts` does not exist. `next.config.mjs` has no auth or headers config.
- **Evidence:** `// ⚠️ VULNERABILITY: No authentication/authorization check // Anyone can access all service requests`
- **Impact:** Any anonymous client can read every request, including `reportedBy` names and locations, and can call POST. The sibling `[id]/route.ts` PATCH is also unauthenticated, so anyone can change priorities.
- **Remediation:**
  - Add a session or token check at the top of each handler, or in `middleware.ts` matching `/api/service-requests/:path*`. Return `401` for no identity and `403` for insufficient role, using the `{ success: false, error }` envelope.
  - Restrict `GET` and `PATCH` by role (dispatcher or technician). For customers, scope reads to their own records.
- **CLAUDE.md rule:** none. Authentication is not yet a stated rule.
- **Type:** pattern-visible for the missing check. The role model (who may read, create, patch) requires business context and human judgment.

### CR-02 High: Stack trace and internal details returned to the client (deliberate)
- **Location:** `route.ts:107-114`, mainly line 112
- **Evidence:** `details: error instanceof Error ? error.stack : String(error),`
- **Impact:** A 500 response leaks file paths, module names, and framework internals. This helps an attacker map the server and can expose secrets embedded in error messages. The 500 response also adds a non-envelope `details` field.
- **Remediation:** Return only `{ success: false, error: 'Failed to create service request' }`, as `[id]/route.ts:47-52` already does. Log the error server-side with `console.error`, without request bodies or PII. Use a correlation ID if the client needs a reference.
- **CLAUDE.md rule:** envelope convention (extra field). The no-secrets rule is at risk if secrets appear in error messages.
- **Type:** pattern-visible

### CR-03 High: Stored text is not sanitized, and a confirmed HTML sink exists (deliberate)
- **Location:** `route.ts:90-97` (title, description, `reportedBy`, location pass through). Sink: `src/app/service-requests/[id]/page.tsx:47`.
- **Evidence:** `// ⚠️ VULNERABILITY: No input sanitization` in the route. In the page: `dangerouslySetInnerHTML={{ __html: request.description }}`.
- **Impact:** A `description` such as `<img src=x onerror=...>` is rendered as live HTML on the detail page, which is stored XSS. It is latent today because POST does not persist (CR-05). Once persistence is added, it becomes exploitable. The zod schema checks length only, not content.
- **Remediation:**
  - Primary fix: remove `dangerouslySetInnerHTML` at the sink and render the text as a React child, since React escapes it.
  - If rich text is needed, sanitize on output with a vetted library such as DOMPurify.
  - Optionally add an allow-list `.regex()` or a refinement rejecting `<` and `>` on short fields (title, location, `reportedBy`).
- **CLAUDE.md rule:** none directly. It falls under the Session 10 exercise.
- **Type:** pattern-visible. The decision on whether rich text is a requirement needs a human.

### CR-04 Medium: ID generation is based on the seed file, so IDs collide and are predictable
- **Location:** `route.ts:93`
- **Evidence:** `id: \`SR-${String(seedData.serviceRequests.length + 1).padStart(3, '0')}\``
- **Impact:** `seedData` is the static JSON. Every POST returns the same id (`SR-014` with the current seed data) instead of a unique one. When persistence is added, new records would overwrite or duplicate each other. Sequential IDs are also guessable, which is an IDOR enabler when combined with CR-01. The seed.json grep suggests about 13 seed records, so treat the exact value as indicative.
- **Remediation:**
  - Generate IDs inside the store, for example a monotonic counter guarded against concurrent requests, or `crypto.randomUUID()` if guessability matters.
  - Keep the `SR-\d{3,}` format only if `serviceRequestIdSchema` must stay compatible.
  - Enforce authorization on per-record access regardless of ID format.
- **CLAUDE.md rule:** none
- **Type:** pattern-visible. The ID format choice requires business context.

### CR-05 Medium: POST never persists, and the response claims success
- **Location:** `route.ts:92-105`. `service-request-store.ts` has no create function.
- **Evidence:** `newRequest` is built and returned with `201` but never written to the store used by `GET`.
- **Impact:** This is mainly a correctness issue, but it has a security side. Clients believe the request exists, so an emergency report can be silently lost. It also hides CR-03 until persistence lands. The security properties of the real write path (ID, sanitization, authorization) are untested.
- **Remediation:** Add `createServiceRequest()` to the store and call it from POST. Re-review once it exists.
- **CLAUDE.md rule:** none
- **Type:** requires business context. It may be intentional for the exercise.

### CR-06 Medium: No rate limiting, request body size cap, or content-type check
- **Location:** `route.ts:73` (`await request.json()`) and the whole handler. No `middleware.ts`.
- **Evidence:** The body is fully parsed before any size check. Zod limits only apply after parsing.
- **Impact:**
  - Unauthenticated callers can spam POST, flooding the store once persistence exists.
  - Large bodies waste memory and CPU.
  - `GET` returns the entire collection with no pagination, so response size grows with data.
- **Remediation:**
  - Check `Content-Length` (reject above about 10 KB with `413`) and require `application/json`, returning `415`.
  - Add rate limiting in middleware or at the edge (per IP and per user).
  - Add `limit` and `offset` query params, validated by `listQuerySchema`, to `GET`.
- **CLAUDE.md rule:** none
- **Type:** pattern-visible. Thresholds need human judgment.

### CR-07 Low: Response data minimization
- **Location:** `route.ts:66`
- **Evidence:** `return NextResponse.json({ success: true, data: results });` returns whole records.
- **Impact:** Reporter names and locations (PII-like) go to every caller. This is only a concern once CR-01 is fixed. List views probably need fewer fields.
- **Remediation:** Map records to a response DTO that omits `reportedBy` for unprivileged roles, and for list endpoints return only the fields the UI uses.
- **CLAUDE.md rule:** none
- **Type:** requires business context

### CR-08 Low: Misleading "SQL injection" comment, and no real injection risk today
- **Location:** `route.ts:38-50`
- **Evidence:** the comment claims the pattern is injectable. The code is an in-memory `String.includes` filter on a zod-validated, length-capped string.
- **Impact:** None at runtime. There is no query string, no DB, no regex built from user input, and no ReDoS risk. The comment documents the pattern a real DB-backed version must avoid. The risk is that someone later swaps in better-sqlite3 with string concatenation, as the comment shows.
- **Remediation:** When better-sqlite3 is adopted, use parameterized statements (`WHERE title LIKE ?` with `%${escaped}%`) and escape `%` and `_` wildcards. Keep the comment as is, since this is exercise material.
- **CLAUDE.md rule:** none
- **Type:** pattern-visible

### CR-09 Low: Body schema is non-strict, so unknown keys are silently dropped
- **Location:** `route.ts:81`, with the schema in `service-request-schemas.ts:30-37`
- **Evidence:** `z.object({...})` strips extra keys. `toFieldErrors` already handles `unrecognized_keys`, which implies strict was intended. The sibling `updatePrioritySchema` uses `z.strictObject`.
- **Impact:** Mass assignment is not possible here: the route maps fields explicitly and hard-codes `status: 'open'` (line 98), which is good. Attempts to pass `status` or `id` are silently ignored rather than rejected. This is inconsistent behavior and hides client bugs.
- **Remediation:** Use `z.strictObject` for `createServiceRequestSchema` so unknown keys return 400.
- **CLAUDE.md rule:** zod validation convention (partially, consistency)
- **Type:** pattern-visible

### CR-10 Low: GET has no error handling or logging, so failures bypass the envelope
- **Location:** `route.ts:17-67` (no try/catch). The POST catch at line 106 does not log.
- **Evidence:** `GET` has no `try/catch`. An unexpected throw gives Next's default HTML or plain 500, not `{ success: false, error }`. The POST catch returns the error to the client but never logs it server-side.
- **Impact:** This breaks the envelope convention and loses operational visibility. There is no sensitive data in logs today, because nothing is logged.
- **Remediation:** Wrap `GET` in `try/catch` returning `{ success: false, error: 'Failed to fetch service requests' }` with 500. Add server-side `console.error` of the error name and message only, with no request bodies.
- **CLAUDE.md rule:** response envelope
- **Type:** pattern-visible

## Things done well
- All query params in `GET` go through `listQuerySchema` with `safeParse` and a 400 on failure (lines 20-33). Enums and length caps are applied, and empty strings are rejected.
- Invalid JSON returns 400 inside the envelope (lines 71-79).
- Body input is validated with `createServiceRequestSchema` and a field-level 400 (lines 81-87).
- There is no mass assignment: fields are mapped explicitly and `status` is forced to `'open'` server-side (line 98).
- No secrets, keys, or env values appear in the file. The Groq key is not imported here.
- `createdAt` and `updatedAt` are set server-side, not from client input.

## Review decision log
| Field | Entry |
|---|---|
| Decision | BLOCK for production use. Deliberate-vulnerability findings (CR-01, CR-02, CR-03, CR-08) are recorded and left unmodified per the Session 10 rules. |
| Reviewer | reviewer agent |
| Sign-off | Pending human sign-off |
| Justification | One Critical finding (unauthenticated access to PII and write endpoints) plus two High findings. The non-deliberate findings (CR-04, CR-05, CR-06, CR-07, CR-09, CR-10) are real but moderate. |
| Risks | The sink in `[id]/page.tsx:47` was found by a targeted grep only, not a full review of that file. Severity of CR-03 would rise if persistence is added before the sink is fixed. The role model for CR-01 and the data policy for CR-07 are assumptions needing product input. |
| Mitigation | Fix CR-02 and CR-03 first because they are cheap and pattern-visible. Add auth middleware (CR-01), then re-run this review after persistence (CR-05) is implemented. Add body-size and rate limits (CR-06). |
