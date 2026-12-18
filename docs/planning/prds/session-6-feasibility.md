# Feasibility Report: session-6

| | |
|---|---|
| **PRD** | `docs/planning/prds/session-6.md` (Coda: PRD: Session 6), **not enriched** |
| **Team** | 1 FE (supplied; no `knowledge/team/team-roster.md`, only the template, so no roster cross-check or velocity weighting) |
| **Timeline** | 1 session (3-4 hours) |
| **Date** | 2026-12-17 |
| **Branch** | `feature/session-6` @ `cd60245` |

## Technical Feasibility: HIGH

Current stack covers everything: Next.js 14 App Router, zod 4 already installed and already used by the triage routes, data is 8 records from `src/data/seed.json` (no database, no migration). No external services are touched.

## What already exists (do not redo)

- **Sorting:** nothing. `GET /api/service-requests` only reads `q`, `category`, `priority`, `status`; `src/app/service-requests/page.tsx` is a 61-line server component rendering `seedData` directly (it does not call the API).
- **Zod bug (CLA-5):** partly done on this branch. `POST /api/ai/triage` and `/api/ai/triage/batch` already validate with zod (`src/lib/triage-schemas.ts`, Session 5, `cd60245`). Remaining: `GET` and `POST /api/service-requests`.

## Resource Estimate (remaining work only)

| Work item | Role | Estimate |
|---|---|---|
| A. `sortBy`/`sortOrder` on the API, zod query schema, shared sort helper | FE (full-stack) | 0.75 h |
| B. Sortable headers in the table, `aria-sort`, direction indicator | FE | 1.0 h |
| C. Manual verification (no test framework), lint, build | FE | 0.5 h |
| **Feature subtotal (A-C)** | | **~2.25 h** |
| D. Zod for `GET`/`POST /api/service-requests` (CLA-5 remainder) | FE | 1.0-1.5 h |
| **Feature + bug** | | **~3.25-3.75 h** |

**Timeline fit:** feature alone **YES** (~2.25 h of 3-4 h). Feature plus bug **TIGHT** (fills the whole session with no buffer for review or `/GenerateTests`). The README already schedules the bug for Section 2, so assess the feature only for this session.

## Integration Touchpoints

1. `GET /api/service-requests` (internal, stable). Low risk, but the file contains `DELIBERATE VULNERABILITY` blocks (the `q` filter and the `POST` handler) that must stay byte-for-byte.
2. `src/app/service-requests/page.tsx` (internal). Medium risk: the server/client decision below.
3. `src/lib/utils.ts` `getPriorityColor` (read-only reuse; already knows the 4 real priorities).

No external APIs, no Groq calls, no data migration.

## Prerequisites

1. **Decide the UI approach before `/ImplementFeature`** (15 min, see AMBER-1).
2. **Create a Linear issue for the feature.** Sortable columns has no ticket, so `/ImplementFeature` has nothing to update.
3. **Agree the status sort order.** The PRD does not define it, and the data uses `open`, `assigned`, `completed` (see AMBER-2).

## Risk Summary

- **RED:** none.
- **AMBER-1 — Server to client conversion.** The README asks to convert the page to a client component. That moves data loading to a client `fetch` (loading/error states, extra JS, no SSR of the table) and makes the page call its own API. Alternative: keep the page a server component, read `sortBy`/`sortOrder` from `searchParams`, and render headers as links; the API and the page share one `sortServiceRequests()` helper. Simpler, shareable URLs, no stale-result race. Pick one deliberately.
- **AMBER-2 — Type and data disagree.** `ServiceRequest` in `src/types/index.ts` says `id: number`, `created_at`, statuses `in_progress/resolved/closed`; `seed.json` has `id: "SR-001"`, `createdAt`, statuses `assigned/completed`. Sorting must follow the seed data, not the type, or the build may pass while sorting silently does nothing.
- **AMBER-3 — Deliberate vulnerabilities in the same file.** Editing `GET` touches the file holding Session 10 material. The diff must not change any `⚠️ DELIBERATE VULNERABILITY` line.
- **AMBER-4 — No test framework.** Verification is manual this session; `/GenerateTests` (step 1.7) produces specs only.
- **AMBER-5 — Reconstructed PRD.** Requirements come from the README and Linear, not the instructor's original. One error was already found and fixed (priority order); others may exist.
- **GREEN:** small dataset, zod already in use, no external dependencies, 1 FE can own both layers.

## Overlap with CLA-5

The list-query zod schema needed for `sortBy`/`sortOrder` is the same schema CLA-5 needs for `q`, `category`, `priority`, `status`. Write it once now (in `src/lib/`, next to `triage-schemas.ts`) and let the Section 2 fix extend it, instead of creating two schemas.

## Recommendation: PROCEED (feature only)

Conditions:
- Scope this session to sortable columns; leave the `/api/service-requests` zod fix for Section 2 (`/FixBug` CLA-5).
- Choose the UI approach (AMBER-1) at the `/ImplementFeature` specification checkpoint.
- Sort by the fields and values that exist in `seed.json`; priority order emergency > urgent > routine > low, unknown last.
- Do not touch `DELIBERATE VULNERABILITY` code; check the diff before committing.
- Log a Linear issue for the feature (or accept that `/ImplementFeature` cannot update Linear).
- Use `stack=["api","ui"]` so no schema/DB layer is added.
