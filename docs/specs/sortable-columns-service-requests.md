# Spec: Sortable Columns for Service Requests Table

| | |
|---|---|
| **PRD** | `docs/planning/prds/session-6.md` §1 (Coda: PRD: Session 6) |
| **Feasibility** | `docs/planning/prds/session-6-feasibility.md` (PROCEED, feature only) |
| **Stack** | `api`, `ui` (no database layer) |
| **Linear** | CLA-7 |
| **Status** | Approved (checkpoint 1, 2026-12-17) |

## Data facts (from `src/data/seed.json`, 8 records)

- Fields: `id` ("SR-001"), `title`, `description`, `category`, `priority`, `status`, `location`, `reportedBy`, `createdAt`, `updatedAt`.
- Priorities: `emergency`, `urgent`, `routine`, `low`.
- Statuses: `open`, `assigned`, `in-progress`, `completed` (hyphen, not the `in_progress` of `src/types/index.ts`).
- The `ServiceRequest` type disagrees with this data; this feature follows the data and does not change the type.

## Sort rules

| `sortBy` | Order (asc) |
|---|---|
| `id` | string compare (SR-001 … SR-008) |
| `title`, `category`, `location` | case-insensitive `localeCompare` |
| `priority` | by severity rank: emergency(0) < urgent(1) < routine(2) < low(3); asc = most severe first |
| `status` | by workflow rank: open(0) < assigned(1) < in-progress(2) < completed(3) |
| `createdAt` | chronological (API only, not a visible column) |

- Unknown priority or status values always sort **last**, in both directions.
- Ties keep a stable order by `id`.
- `sortOrder`: `asc` (default) or `desc`. No `sortBy` = current seed order (backward compatible).

## Files

| File | Agent | Change |
|---|---|---|
| `src/lib/service-request-sort.ts` (new) | api-route-designer | `SORT_FIELDS`, `SortField`, `SortOrder`, rank maps, `sortServiceRequests(items, sortBy, sortOrder)` (pure, returns a new array) |
| `src/lib/service-request-schemas.ts` (new) | api-route-designer | zod `listQuerySchema` with `sortBy` (enum of `SORT_FIELDS`, optional) and `sortOrder` (`asc`/`desc`, default `asc`). CLA-5 later extends this schema with `q`, `category`, `priority`, `status`. |
| `src/app/api/service-requests/route.ts` | api-route-designer | `GET`: validate `sortBy`/`sortOrder` with `safeParse`; on failure return 400 `{ success: false, error: 'Validation failed', fields }`; apply `sortServiceRequests` after the existing filters. `POST` and every `⚠️ DELIBERATE VULNERABILITY` block unchanged. |
| `src/app/service-requests/page.tsx` + `src/components/service-requests/SortableHeader.tsx` (new) | react-component-writer, nextjs-specialist | see UI approach below |

## UI approach

**Decision (2026-12-17, checkpoint 1): Option B, client component + fetch.** Status order open → assigned → in-progress → completed confirmed.

**Option A (recommended): server component + URL params.**
The page stays a server component, reads `searchParams.sortBy`/`sortOrder`, validates them with the same zod schema (invalid → default order, no error page) and sorts with `sortServiceRequests`. `SortableHeader` renders each `<th>` with `aria-sort` and a `<Link>` to `?sortBy=x&sortOrder=y` plus a ▲/▼ indicator.
Pros: no client JS, keyboard and screen-reader friendly by default (links), shareable/bookmarkable URLs, no loading state, no stale-response race. Cons: a navigation per click (fast with 8 rows; App Router keeps the layout).

**Option B (README literal): client component + fetch.**
`'use client'` table that holds sort state and calls `GET /api/service-requests?sortBy&sortOrder`, with loading/error states and an `AbortController` so rapid toggling never shows a stale response. Headers are `<button>`s inside `<th aria-sort>`.
Pros: matches the exercise text, exercises the API from the UI. Cons: table no longer server-rendered, more code, needs loading/error UI.

Both options use the same API, helper and schema.

## Visible sortable columns

ID, Request (title), Category, Priority, Status, Location. Clicking an inactive column sorts it `asc`; clicking the active column toggles `asc`/`desc`.

## Accessibility

- `aria-sort="ascending" | "descending" | "none"` on each `<th>`.
- The interactive element is a link (A) or button (B) with an accessible name, e.g. "Sort by Priority, descending".
- Visible focus style; direction arrow is `aria-hidden`.

## Acceptance criteria

- [ ] `GET /api/service-requests?sortBy=priority&sortOrder=asc` → SR-001/SR-005 (emergency) first, low last.
- [ ] `sortOrder=desc` reverses known values; unknown priorities/statuses stay last.
- [ ] `sortBy=foo` or `sortOrder=up` → 400 with `fields`.
- [ ] Filters plus sort work together (`?category=electrical&sortBy=priority`).
- [ ] No params → same output as today.
- [ ] Clicking headers re-orders and toggles; keyboard-only works; `aria-sort` correct.
- [ ] `git diff` shows no change to any `DELIBERATE VULNERABILITY` line.
- [ ] `npm run lint` and `npm run build` pass.

## Out of scope

Zod for `q`/`category`/`priority`/`status` and `POST` (CLA-5, Section 2), persisted sort preference, pagination, tests (no framework; `/GenerateTests` writes specs in step 1.7).
