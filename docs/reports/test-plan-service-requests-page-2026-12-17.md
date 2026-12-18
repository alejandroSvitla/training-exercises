# Test Plan: Service Requests page (sortable columns, CLA-7)

| | |
|---|---|
| **Target** | `src/app/service-requests/page.tsx` and the components it renders: `src/components/service-requests/ServiceRequestsTable.tsx`, `src/components/service-requests/SortableHeader.tsx` |
| **Types** | unit, integration |
| **Coverage target** | 80% lines/branches on the two components (`page.tsx` is a 10-line wrapper) |
| **Spec** | `docs/specs/sortable-columns-service-requests.md` |
| **Date** | 2026-12-17 |
| **Status** | Specification only. No test code; no test framework installed yet |

## Framework (confirm before implementing)

Nothing is installed. Per CLAUDE.md: React Testing Library for components, MSW for API mocking.

- Proposed: **Vitest** + `@vitejs/plugin-react` + `jsdom` + `@testing-library/react` + `@testing-library/user-event` + `@testing-library/jest-dom` + **MSW** (`msw/node`), plus `@vitest/coverage-v8`.
- Alternative: Jest + `next/jest`. Vitest is lighter and faster for this repo; either works.
- Needs a `test` script in `package.json` and the `@/` alias in the Vitest config.
- `next/link` renders fine in jsdom; no mock needed.

## Unit Tests: `SortableHeader` (9 cases)

1. Renders a `<th scope="col">` containing a `<button type="button">` with the label text.
2. Inactive (`activeField !== field`): `aria-sort="none"`, button name "Sort by {label}", indicator ▲ with the muted class.
3. Active + `asc`: `aria-sort="ascending"`, name "Sort by {label}, ascending", indicator ▲ with the active class.
4. Active + `desc`: `aria-sort="descending"`, name "Sort by {label}, descending", indicator ▼.
5. Click calls `onSort` once with its own `field`.
6. Keyboard: focus the button, press Enter, then Space; `onSort` is called each time.
7. The indicator `<span>` has `aria-hidden="true"` (not part of the accessible name).
8. `activeField={null}` is treated as inactive.
9. Snapshot-free style check: the `<th>` keeps the header classes `px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase`.

## Unit Tests: `ServiceRequestsTable` (14 cases, `fetch` mocked by MSW)

Rendering and states
1. Initial render: "Loading service requests…" row, wrapper `aria-busy="true"`, count empty.
2. After a successful load: one row per record, count "{n} total", `aria-busy="false"`.
3. Each row: ID and title link to `/service-requests/{id}`; category shows icon + text; priority and status badges get the classes from `getPriorityColor`/`getStatusColor`.
4. Empty data (`data: []`): "No service requests found." row and "0 total".
5. API error envelope (400 `{ success:false, error:'Validation failed' }`): `role="alert"` with "Validation failed".
6. Network failure (MSW `HttpResponse.error()`): alert with the fetch error message.
7. Non-JSON error body (500 with HTML): alert "Request failed (500)".

Sort interaction
8. First fetch has no query string (`/api/service-requests`).
9. Click "Priority" header: request has `sortBy=priority&sortOrder=asc`; header shows `aria-sort="ascending"`.
10. Click "Priority" again: `sortOrder=desc`, `aria-sort="descending"`.
11. Click "Status" after "Priority desc": `sortBy=status&sortOrder=asc` (new column resets to asc); Priority returns to `aria-sort="none"`.
12. While re-sorting: previous rows stay visible with `opacity-60`, `aria-busy="true"`; no loading row.
13. Rows render in the order returned by the API (the component does not re-sort).
14. Recovery: an error followed by a successful sort clears the alert.

## Integration Tests (6 cases)

Render `ServiceRequestsPage` (or the table) with MSW handlers that call the real `sortServiceRequests` helper over `src/data/seed.json`, so UI and sort logic run together.

1. Page renders the "Service Requests" heading and the table; 8 rows, "8 total".
2. Click Priority: first rows are SR-001 and SR-005 (emergency), last rows SR-004 and SR-008 (low).
3. Click Priority twice: low first, emergency last.
4. Click Status: open rows (SR-001, SR-004, SR-006, SR-008) first, SR-007 (completed) last.
5. Click ID twice: SR-008 first.
6. Keyboard-only flow with `user-event`: Tab to the "Priority" header button, Enter, then Enter again; order and `aria-sort` follow.

## Edge Cases

- **Stale responses (rapid toggling):** handler delays the first response (e.g. 200 ms) and answers the second immediately; click Priority, then click again before the first resolves. Expected: final rows match the *second* request; the aborted response never renders; no error alert from the `AbortError`.
- **Unmount during fetch:** unmount before the response; no "state update on unmounted component" warning and the request is aborted.
- **Unknown priority/status values** in the data (e.g. `priority: 'critical'`): rendered with the fallback badge class; with the real API they sort last in both directions.
- **Error after successful load:** old rows remain visible together with the alert (current behaviour; confirm it is intended).
- **Error on first load:** no rows, no "No service requests found." row, only the alert.
- **Very long title/location:** layout does not break (visual; optional).

## Mock Requirements

- **MSW** `http.get('/api/service-requests')`: configurable per test (success with fixture rows, empty, 400 envelope, 500 HTML, network error, delayed response). Read `sortBy`/`sortOrder` from the request URL to assert what the UI sent.
- **Fixtures:** 3-4 rows for unit tests (one per priority, one unknown); the full `seed.json` for integration tests.
- **Fake timers or MSW `delay()`** for the stale-response case.
- No Groq or other external calls involved.

## Estimated Coverage

| File | Estimate |
|---|---|
| `SortableHeader.tsx` | ~100% (all branches: active/inactive, asc/desc) |
| `ServiceRequestsTable.tsx` | ~90% (every state, both sort branches, abort path) |
| `page.tsx` | 100% via integration test 1 |

Target 80% is met with the unit cases alone; the integration cases cover the cross-module behaviour.

## Findings while planning (not test cases)

1. `SortableHeader` is declared generic, but `FC<SortableHeaderProps>` fixes the field type to `string`, so the table casts `f as SortField`. Minor typing issue; harmless at runtime.
2. After an error, earlier rows stay on screen under the alert. Decide if that is wanted (edge case above).
