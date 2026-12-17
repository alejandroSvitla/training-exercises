# Test Plan: `GET`/`POST /api/service-requests`

| | |
|---|---|
| **Target** | `src/app/api/service-requests/route.ts`, plus the modules it uses: `src/lib/service-request-sort.ts`, `src/lib/service-request-schemas.ts` |
| **Types** | unit, integration |
| **Coverage target** | 90% lines/branches on the three files |
| **Related** | CLA-7 (sorting, done), CLA-5 (zod for filters and POST, open) |
| **Date** | 2026-12-17 |
| **Status** | Specification only. No test code; no test framework installed yet |

## Framework (confirm before implementing)

Same proposal as the page plan: **Vitest**. The route tests use the `node` environment (not jsdom).

- **Unit:** call the exported `GET`/`POST` directly with `new NextRequest('http://localhost/api/service-requests?...')` and read `await res.json()` and `res.status`. No server is needed.
- **Integration:** the same handlers with the real `seed.json`, helper and schema (no mocks). Optionally a smoke suite against `next start` with `fetch`.
- No MSW needed here, because the route makes no outbound calls.

## Rules for this file

- Lines marked `⚠️ DELIBERATE VULNERABILITY` are Session 10 material. Tests **document** their current behaviour; they do not assert a fix.
- Cases that only pass after CLA-5 are marked **[CLA-5, failing-first]**. Write them as `it.fails` or `it.todo` now, so they flip when the bug is fixed.

## Unit Tests: `sortServiceRequests` (12 cases)

1. Returns a **new** array; the input array is not mutated.
2. `id` asc and desc: SR-001…SR-008 and the reverse.
3. `title` asc is case-insensitive ("apple" before "Banana").
4. `category` and `location` use the same case-insensitive compare.
5. `priority` asc: emergency → urgent → routine → low.
6. `priority` desc: low → routine → urgent → emergency.
7. Unknown priority (`'critical'`) is **last in asc and in desc**.
8. `status` asc: open → assigned → in-progress → completed; unknown last in both directions.
9. `createdAt` asc and desc are chronological.
10. Invalid `createdAt` (`'not-a-date'`) is last in both directions.
11. Ties (same priority) are ordered by `id` ascending in **both** directions.
12. Empty array returns `[]`; a single item returns a copy.

## Unit Tests: `listQuerySchema` (7 cases)

1. `{}`: success, `sortOrder` defaults to `'asc'`, `sortBy` is undefined.
2. Every value in `SORT_FIELDS` is accepted.
3. `sortBy: 'foo'`: failure on path `sortBy`.
4. `sortBy: ''` (from `?sortBy=`): failure. See edge cases.
5. `sortBy: 'Priority'` (wrong case): failure.
6. `sortOrder: 'DESC'` or `'up'`: failure on path `sortOrder`.
7. Both invalid: two issues, one per field.

## Unit Tests: `GET` handler (13 cases)

1. No params: 200, `{ success: true, data }` with 8 items in seed order.
2. `sortBy=priority&sortOrder=asc`: 200, emergency first and low last.
3. `sortBy=priority&sortOrder=desc`: reversed, with ties still ordered by id.
4. `sortBy=status`: `sortOrder` defaults to asc.
5. `sortOrder=desc` with no `sortBy`: 200, seed order unchanged.
6. `sortBy=foo`: 400 `{ success:false, error:'Validation failed', fields:{ sortBy } }`.
7. `sortOrder=up`: 400 with `fields.sortOrder`.
8. Both invalid: 400 with both keys in `fields`, one message each.
9. Validation runs **before** filtering: `?category=electrical&sortBy=foo` gives 400, not filtered data.
10. `category=electrical&sortBy=priority`: 200, only electrical rows, sorted (SR-003, SR-006, SR-004).
11. `priority=low&status=open&sortBy=id&sortOrder=desc`: SR-008, SR-004.
12. Filter with no matches plus sort: 200 `data: []`.
13. `q=leak` (current vulnerable filter, documented): matches title or description, case-insensitive. Combined with `sortBy=createdAt` it returns sorted results.

## Unit Tests: `POST` handler (current behaviour + CLA-5) (7 cases)

1. Valid body: 201, `{ success: true, data }` with `status: 'open'`, ISO `createdAt`/`updatedAt`, and `id` `SR-009`.
2. Missing `category`/`priority`/`reportedBy`: defaults `general`, `routine`, `Anonymous`.
3. Nothing is persisted: a second POST also returns `SR-009`, and `GET` still returns 8 items.
4. Malformed JSON body: today 500 with `details` containing a stack. **Documents the deliberate verbose-error vulnerability (Session 10). Do not assert its removal.**
5. **[CLA-5, failing-first]** Empty `title` gives 400 with `fields.title`.
6. **[CLA-5, failing-first]** Invalid `category` or `priority` gives 400 with field messages.
7. **[CLA-5, failing-first]** Malformed JSON gives 400. This conflicts with case 4: decide with the CLA-5 scope, since the `catch` block is Session 10 material.

## Integration Tests (5 cases)

Real handler, real `seed.json`, real helper and schema.

1. For every `SORT_FIELDS` value × asc/desc (14 calls): 200 and `data` equals `sortServiceRequests(seed, field, order)`.
2. Sorting is stable across calls: the same request twice gives identical order.
3. Filters and sort together over the real data: each filter value × `sortBy=priority`. Results are a subset of the filtered list in priority order.
4. Contract with the UI: the response shape matches what `ServiceRequestsTable` reads (`success`, `data[]` with `id`, `title`, `category`, `priority`, `status`, `location`), and an error has `error` as a string.
5. Optional smoke test against `next start`: `GET /api/service-requests?sortBy=priority` over HTTP returns 200 JSON. This repeats the manual curl check from 2026-12-17.

## Edge Cases

- **`?sortBy=` (empty value):** `searchParams.get` returns `''`, not `null`, so the request gets 400. Decide whether an empty value should mean "no sort" (`''` to `undefined`) or stay an error. The current behaviour is 400.
- **Repeated param** `?sortBy=id&sortBy=title`: `get()` takes the first value, so the sort is by `id`. Test it so the behaviour is explicit.
- **Wrong case** `sortBy=Priority` or `sortOrder=DESC`: 400. The enums are case-sensitive.
- **Unknown filter values** (`priority=foo`): today 200 with `[]` (silent). **[CLA-5, failing-first]** It should return 400.
- **URL-encoded values** (`sortBy=%70riority`): decodes to `priority`, so 200.
- **Very long query string:** no crash, 400 for an invalid value.
- **`seed.json` mutation guard:** after any GET or POST, `seedData.serviceRequests` is unchanged, both in order and in length.

## Mock Requirements

- None for `GET`: the data is a static import of `seed.json`.
- Unit tests of `sortServiceRequests` use small inline fixtures, including unknown priority or status and an invalid date.
- `POST` timestamps: use fake timers (`vi.useFakeTimers().setSystemTime(...)`) to assert exact `createdAt`/`updatedAt`.
- Optional: `vi.mock('@/data/seed.json')` with a 0-item or 1-item dataset for the empty and single-row branches of the handler.

## Estimated Coverage

| File | Estimate |
|---|---|
| `service-request-sort.ts` | ~100% (every `switch` case, unknown and invalid branches, tie-break) |
| `service-request-schemas.ts` | 100% |
| `route.ts` `GET` | ~100% (validation failure, each filter branch, sort or no sort) |
| `route.ts` `POST` | ~95% (success, defaults, `catch` through malformed JSON) |

The 90% target is reachable today with the non-CLA-5 cases. The CLA-5 cases add coverage once the fix lands.

## Findings while planning (not test cases)

1. `?sortBy=` with an empty value returns 400. That is probably fine, but it is a product decision.
2. `POST` IDs are always `SR-009` because nothing is persisted. CLA-6 needs an in-memory store (decided 2026-12-06), which will change test case 3 of `POST`.
3. CLA-5 and the Session 10 rule collide on malformed JSON in `POST`: the 400 fix touches the deliberately vulnerable `catch` block. Settle this before `/FixBug` CLA-5.
