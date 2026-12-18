# Spec: Inline AI Priority Triage (CLA-6)

> Status: approved 2026-12-17 (option A), implemented on feature/session-6 (1df75d9, 475b1f6, 5bd2852) | Session 6 Section 3 | Branch base: `feature/session-6`
> Sources: Linear CLA-6, own Coda PRD copy (https://coda.io/d/_d2ZHW7u5Ykd/_suvUy0Ur), existing code

## Goal

Dispatchers get an AI priority assessment from the Service Requests table without leaving it: a triage button per row opens a modal that compares the current priority with the AI suggestion and applies it in one click.

## Existing pieces (reuse, do not redo)

- `POST /api/ai/triage` + `triageWithCache` (`src/lib/groq.ts`), output validated by `triageOutputSchema` (`src/lib/triage-schemas.ts`): `{ category, priority, skillLevel, suggestedResponse, reasoning, confidence }`
- `ServiceRequestsTable` (client component, fetches `GET /api/service-requests`, sortable)
- `src/lib/service-request-schemas.ts` (CLA-5): `PRIORITIES`, `toFieldErrors`, error envelope
- `getPriorityColor` in `src/lib/utils.ts`

## Design

### 1. In-memory store (decided 2026-12-06 in CLA-6)
`src/lib/service-request-store.ts`
- Module-level copy of `seedData.serviceRequests`, kept on `globalThis` so dev hot reload does not reset it
- `listServiceRequests()`, `getServiceRequest(id)`, `updateServiceRequestPriority(id, priority)` (sets `updatedAt`)
- Survives client reloads; resets on server restart (documented limitation, no DB)
- `GET /api/service-requests` reads from the store instead of the raw JSON import so the table sees updates. Deliberate-vulnerability blocks stay as they are.

### 2. `PATCH /api/service-requests/[id]` (api-route-designer)
`src/app/api/service-requests/[id]/route.ts`
- Params: `id` validated with zod (`/^SR-\d{3,}$/`); body: `{ priority: enum(PRIORITIES) }` (strict object)
- 400 `{ success: false, error: 'Validation failed', fields }` for invalid id/body, 400 `Invalid JSON body` for malformed JSON
- 404 `{ success: false, error: 'Service request not found' }`
- 200 `{ success: true, data: updatedRequest }`
- Next.js 14: `params` is a plain object (not a Promise)

### 3. UI (react-component-writer)
`src/components/service-requests/`
- `TriageButton.tsx`: icon button in a new last column "AI", `aria-label="AI triage for SR-001"`, keyboard accessible
- `AITriageModal.tsx`: `role="dialog"`, `aria-modal`, labelled by title; closes on Close button, Escape and backdrop click; focus trap; returns focus to the trigger on close
  - Shows title, description, category, priority, status, location
  - On open calls `POST /api/ai/triage` with the description; loading state (`aria-busy`, spinner text), error state (`role="alert"` + Retry)
  - `PriorityComparison.tsx`: current vs AI-suggested priority side by side (colored badges), "Same priority" note when equal, AI reasoning and confidence
  - "Apply AI priority" button (disabled while loading, when equal, or while saving) calls PATCH; on success closes the modal and updates the row in the table state (no reload); on failure shows the error in the modal
- `ServiceRequestsTable.tsx`: new column, modal state (selected row), `onApplied(updatedRow)` replaces the row in `rows`

## Out of scope

- Real persistence (SQLite), auth on PATCH, rate limiting / verbose errors on `/api/ai/triage` (Session 10 deliberate vulnerabilities)
- Detail page `[id]` keeps reading `seed.json` (has the deliberate XSS exercise)

## Open decision: E2E tests

CLA-6 Definition of Done asks for Playwright E2E tests (chromium/firefox/webkit), `E2E_MOCK_AI=1` mock and an a11y scan. Playwright is not installed and `groq.ts` has no mock mode.
- Option A (proposed): implement the feature now, verify with lint, build and curl/manual checks; track Playwright + mock as a follow-up
- Option B: also install Playwright + `@axe-core/playwright`, add `E2E_MOCK_AI` to `groq.ts`, write the specs (adds ~1.5-2 h)

## Verification

- `npm run lint`, `npm run build`
- curl: PATCH valid (200), invalid priority (400 with `fields.priority`), unknown id (404), bad JSON (400); GET reflects the new priority
- Manual: button per row, modal open/close (button, Escape, backdrop), focus trap, comparison, apply updates the row

## Implementation plan (parallel, isolated worktrees)

| # | Agent | Files | Depends on |
|---|-------|-------|------------|
| A | api-route-designer | store, `GET` switch to store, `[id]/route.ts` | - |
| B | react-component-writer | `TriageButton`, `AITriageModal`, `PriorityComparison`, table changes | API contract above (not code) |
| C | (main) | merge A + B into `feature/session-6`, lint, build, verify, update Linear | A, B |

## Follow-ups (from dev-manager review, 2026-12-17)

- Deferred (option A): `E2E_MOCK_AI=1` mock mode in `src/lib/groq.ts`, Playwright specs on chromium/firefox/webkit, `@axe-core/playwright` scan of the modal
- In-memory store resets on server restart (no persistence by design)
- `/api/ai/triage` validation errors use `fieldErrors` instead of `fields` (route holds Session 10 deliberate vulnerabilities; out of scope)
- `PRIORITIES`/`CATEGORIES` are defined in both `triage-schemas.ts` and `service-request-schemas.ts`; consolidate later
- Modal fixes in progress: D1 unrecognized body keys per field, D2 backdrop drag-close, D3 no close while saving
