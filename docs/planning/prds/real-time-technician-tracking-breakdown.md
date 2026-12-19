---
prd: real-time-technician-tracking
generatedAt: 2026-12-19
command: /Breakdown prd="real-time-technician-tracking" targetSize="4-8h" includeTests=true dryRun=true suggestAssignees (roster applied)
dryRun: true
items: 57
testItems: 23
targetSize: 4-8h
baselineHours: "327 (range 281-373)"
adjustedHours: "372.6 (roster-adjusted, point estimate)"
prdStatusAtBreakdown: feasibility-assessed (validation 24%, needs-revision)
---

# Work Breakdown: Real-Time Technician Tracking

> **WARNING: PROCEEDING AGAINST THE RECOMMENDATION (training exercise).** The PRD scored **24%** on validation (threshold 70, result `needs-revision`) and 15% on implementability. Enrichment ran only by user override. The Session 7 recommendation was **DEFER**, and the feasibility rating is **LOW**. The user knowingly proceeds for practice (Session 8). This breakdown is a **provisional planning artifact, not a commitment**. The PRD has no acceptance criteria, no security section and no NFRs, so every criterion below is derived only from the PRD text or from the enrichment's labelled ASSUMPTIONs (marked `[A1]`..`[A7]`). Open PO questions were **not** answered here. Numbers carry the enrichment's confidence: LOW.

**Mode:** DRY RUN. Nothing was created in Linear or any tracker.

## 1. Header summary

| Metric | Value |
|--------|-------|
| Work items total | **57** (34 build/spike/enabler items + 23 test items) |
| Test items | **23** |
| Target size | **4-8h** (baseline, per item; spikes are time-boxes of 4-8h) |
| Baseline total (1.0 velocity) | **327h** (range 281-373h) |
| Roster-adjusted total | **372.6h** (x1.14 of baseline) |
| Team 2-week capacity | **134.4h** (Alice 48 + Bob 38.4 + Carol 48) |
| Load vs capacity | **2.77 cycles** for the whole team, before buffer and review overhead |
| Fits one 2-week cycle? | **No** (see section 7) |

Sizing note: bottom-up item estimates (327h baseline) are lower than the feasibility report's 98 person-days (about 588h at 6h/day) because this breakdown excludes code review and deploy overhead (about 9 days there), DevOps/QA/mobile role gaps priced out-of-area, native mobile client, legal review and PRD re-work. Treat 372.6h as a floor, not a likely outcome.

## 2. Roster

Source: `knowledge/team/team-roster.md` (updated 2026-12-19). Defaults: 6 h/day, 80% capacity percent, 5 days/week. Capacity per person = 10 days x 6h x allocation x 0.8.

| Member | Role / seniority | Velocity | Allocation | 2-week capacity | Skills (BE/FE/DB/INFRA/TEST) |
|--------|------------------|----------|------------|-----------------|------------------------------|
| Alice | Senior backend | 0.8 | 100% | 10 x 6 x 1.0 x 0.8 = **48.0h** | 5 / 2 / 4 / 4 / 3 |
| Bob | Mid full-stack | 1.0 | 80% (on-call) | 10 x 6 x 0.8 x 0.8 = **38.4h** | 4 / 4 / 3 / 2 / 3 |
| Carol | Junior frontend | 1.5 | 100% | 10 x 6 x 1.0 x 0.8 = **48.0h** | 2 / 3 / 1 / 1 / 2 |
| **Team** | | | | **134.4h** | |

Estimation math applied (per `team-roster` task): adjusted = baseline x velocityFactor x out-of-area multiplier. Multipliers: skill 4-5 x1.0, 3 x1.25, 2 x1.5, 1 do-not-assign. Area is covered by the primary role when it is the person's role (Alice backend; Bob backend and frontend as full-stack; Carol frontend). Resulting factors used:

| Owner | backend | frontend | database | infrastructure | testing |
|-------|---------|----------|----------|----------------|---------|
| Alice | x0.8 | not used (skill 2: x0.8 x1.5 = x1.2) | x0.8 (skill 4) | x0.8 (skill 4) | x1.0 (x0.8 velocity x1.25 skill 3) |
| Bob | x1.0 | x1.0 | not used (skill 3: x1.25) | not used (skill 2: x1.5, needs review) | x1.25 (skill 3) |
| Carol | not used (skill 2: x2.25) | x1.5 | **never assigned (skill 1)** | **never assigned (skill 1)** | x2.25 (x1.5 velocity x1.5 skill 2) |

Roster rules honored: nobody is assigned at proficiency 1; Carol gets no database, infrastructure or solo API work; Alice gets no UI work; Bob's infrastructure exposure is zero. Carol's test items are expensive (x2.25) and flagged for pairing/review; they can be moved to Bob or Alice if load allows.

Roster mismatch with feasibility: that report assumed "2 BE, 1 FE" at velocity 1.0 because the roster did not exist yet. The real roster is 1 senior BE, 1 mid FS (80%), 1 junior FE, so BE capacity is lower and DevOps/QA/mobile roles are still missing.

## 3. Blocking preconditions

Nothing below is satisfied today. Items that depend on a precondition are named.

### 3.1 PO sign-off on enrichment assumptions (BLOCKING for all items)

The PO must confirm or replace each assumption. Until then every `[A#]` criterion is provisional and items may need re-sizing.

| Tag | Assumption (from enrichment section 7) | Items most affected |
|-----|----------------------------------------|---------------------|
| A1 | Location comes from a technician-side web/PWA client; native app out of scope | 003, 022, 023 |
| A2 | "Real-time" means seconds-level delay (no figure in PRD, so no guarantee) | 024, 026, 028 |
| A3 | Proximity Dispatch only suggests; never auto-assigns | 032-039 |
| A4 | Sites are campus/building locations with a maintained coordinate table | 008, 034, 040 |
| A5 | Customers receive ETA text only, no live map | 046-051 |
| A6 | Storage moves off seed.json to a persistent database | 002, 010 |
| A7 | Tracking limited to on-shift, consenting technicians | 020, 022, 024 |

Still UNKNOWN (no assumption made; items flagged `needs-refinement`): retention period, meaning of "compliance", ETA accuracy target, notification triggers and channel, scale, rollout/rollback plan, who may see route history, baselines for the 30% dispatch-time and CSAT metrics. Affected: 040, 042, 048, 050, 052, 054, 056.

### 3.2 Legal / privacy sign-off (BLOCKING for any real location data)

Employee location tracking and customer messaging need consent, retention and access rules (possible GDPR/employee-monitoring law). Until signed off, only **simulated data** may be used: items 018-031 can be built against simulated positions; items 046-057 (customer PII, route history retention) must not go beyond dev/test data.

### 3.3 Open bugs and in-flight work

| Item | Detail | Impact |
|------|--------|--------|
| `src/lib/scheduling.ts` midnight bug | `isTechnicianAvailable` returns `true` for off-duty windows crossing midnight (lines 57-66). Known Session 5 exercise bug, deliberately left unfixed; this breakdown does not touch it. | Blocks WI-034 (proximity ranking) from using it. Either the bug is fixed in its own task first, or WI-034 ranks on seed `availability` status only and must not call `scheduling.ts`. Also, no technician schedule data exists in seed. |
| CLA-6 (AI priority triage), in progress | Pending: E2E decision, low review findings. It edits the service-request store and `[id]` PATCH route. | WI-032 (assignment write path) touches the same files; start it after CLA-6 is merged or rebase carefully. |
| Type drift (`src/types/index.ts` vs seed.json vs `seed.ts`) | Three Technician shapes. | Resolved in WI-007 before other tracking types are written. |
| No test framework | `package.json` has no test script. | WI-006 installs it; every test item depends on WI-006. |

### 3.4 Time-boxed spikes (decisions that unblock design)

Unknowns that no engineer can assume away. Each spike is a work item with a hard time-box and a written decision as output.

| Spike | Unknown | Time-box | Owner | Output feeds |
|-------|---------|----------|-------|--------------|
| WI-001 | Hosting target and real-time transport (SSE vs polling, long-lived connections) | 8h | Alice | 012, 017, 026 |
| WI-002 | Storage engine (SQLite on persistent host vs hosted DB); retire or reuse `better-sqlite3` | 6h | Alice | 010 |
| WI-003 | Location client as PWA: HTTPS, background/offline behaviour, battery | 8h | Bob | 022 |
| WI-004 | Map library in Next 14 App Router (`ssr: false`), licence/tile keys, keyboard-accessible alternative | 6h | Carol (pair with Bob) | 028, 030, 056 |
| WI-005 | Routing/ETA and geocoding provider (cost, quota, outage fallback) | 4h | Bob | 040 |

SMS/email provider choice, auth identity provider and cost ceilings are PO/vendor decisions that cannot be time-boxed by engineering; they block 048 and 012 respectively.

### 3.5 Acknowledged and bypassed

PRD revision and re-validation to at least 70 (Session 7 condition 1) is **not** done; the user overrides for practice. Native mobile client is excluded. Q2 2026 timeline is stale and not re-dated.

## 4. Phase tables

Priority: **P1** no dependencies or on the critical path to the first usable slice (simulated positions on a live map); **P2** unblocks downstream work (proximity, ETA, push); **P3** nice-to-have or blocked on PO/legal decisions (notifications, route history). "Adjusted" shows the roster-adjusted range with the applied multipliers. Every test item (T) also depends on **WI-006** (not repeated in the Depends column). Owner is a suggestion only.

### Phase 0: Spikes (baseline 32h, adjusted 32.2h)

| ID | Title | Area | Size | Pri | Depends on | Owner | Adjusted |
|----|-------|------|------|-----|------------|-------|----------|
| WI-001 | Spike: hosting target and real-time transport (SSE vs polling) | infrastructure | 8h box | P1 | none | Alice | 6.4h (x0.8) |
| WI-002 | Spike: persistent storage engine and hosting fit | database | 6h box | P1 | none | Alice | 4.8h (x0.8) |
| WI-003 | Spike: PWA geolocation client (HTTPS, background, offline, battery) | frontend | 8h box | P1 | none | Bob | 8.0h (x1.0) |
| WI-004 | Spike: map library in Next 14 plus accessible list alternative | frontend | 6h box | P1 | none | Carol | 9.0h (x1.5 velocity) |
| WI-005 | Spike: routing/ETA and geocoding provider evaluation | backend | 4h box | P1 | none | Bob | 4.0h (x1.0) |

### Phase 1: Foundations (baseline 63h, adjusted 57.3h)

| ID | Title | Area | Size | Pri | Depends on | Owner | Adjusted |
|----|-------|------|------|-----|------------|-------|----------|
| WI-006 | Install test framework (Vitest, React Testing Library, MSW) and `npm test` | testing | 4-5h | P1 | none | Bob | 5.0-6.3h (x1.25 skill 3) |
| WI-007 | Reconcile Technician/ServiceRequest types with seed.json; add location types | backend | 4-6h | P1 | none | Bob | 4.0-6.0h (x1.0) |
| WI-008 | Site coordinate table (campus/building to lat/lng) and lookup helper | database | 4-5h | P1 | 007 | Alice | 3.2-4.0h (x0.8) |
| WI-009 | Location zod schemas and route-param schemas | backend | 4-6h | P1 | 007 | Alice | 3.2-4.8h (x0.8) |
| WI-010 | Persistent location storage layer (schema, client, migrations) | database | 6-8h | P1 | 002, 007 | Alice | 4.8-6.4h (x0.8) |
| WI-011 | Test: storage layer | testing | 4-6h | P1 | 010 | Alice | 4.0-6.0h (x0.8 x1.25) |
| WI-012 | Auth: role guard for dispatcher/manager on tracking routes | backend | 6-8h | P1 | 001 | Alice | 4.8-6.4h (x0.8) |
| WI-013 | Test: role guard | testing | 4-6h | P1 | 012 | Alice | 4.0-6.0h (x0.8 x1.25) |
| WI-014 | Device token auth for location ingestion | backend | 5-7h | P1 | 009, 012 | Alice | 4.0-5.6h (x0.8) |
| WI-015 | Test: device token auth | testing | 4-5h | P1 | 014 | Alice | 4.0-5.0h (x0.8 x1.25) |
| WI-016 | Feature flag and rollback switch for tracking | infrastructure | 4-5h | P1 | none | Alice | 3.2-4.0h (x0.8) |
| WI-017 | Rate limiting helper and provider-key/env scaffolding | backend | 4-6h | P1 | 001 | Bob | 4.0-6.0h (x1.0) |

### Phase 2: Ingestion, consent and Live Map (Feature 1 plus implied location ingestion; baseline 83h, adjusted 106.8h)

| ID | Title | Area | Size | Pri | Depends on | Owner | Adjusted |
|----|-------|------|------|-----|------------|-------|----------|
| WI-018 | POST location ingestion endpoint | backend | 6-8h | P1 | 009, 010, 014, 016, 017 | Alice | 4.8-6.4h (x0.8) |
| WI-019 | Test: ingestion endpoint | testing | 5-7h | P1 | 018 | Alice | 5.0-7.0h (x0.8 x1.25) |
| WI-020 | Technician tracking consent and on-shift state (model plus API) | backend | 5-7h | P1 | 010, 012 | Bob | 5.0-7.0h (x1.0) |
| WI-021 | Test: consent/on-shift state | testing | 4-5h | P1 | 020 | Bob | 5.0-6.3h (x1.25) |
| WI-022 | PWA technician location client page | frontend | 6-8h | P1 | 003, 018, 020 | Bob | 6.0-8.0h (x1.0) |
| WI-023 | Test: PWA location client | testing | 5-7h | P2 | 022 | Carol (pair Bob) | 11.3-15.8h (x1.5 x1.5) |
| WI-024 | GET latest locations API (staleness, on-shift filter) | backend | 5-7h | P1 | 010, 012, 018, 020 | Bob | 5.0-7.0h (x1.0) |
| WI-025 | Test: latest locations API | testing | 4-5h | P1 | 024 | Alice | 4.0-5.0h (x0.8 x1.25) |
| WI-026 | Live push route (SSE) with polling fallback contract | backend | 6-8h | P2 | 001, 024 | Alice | 4.8-6.4h (x0.8) |
| WI-027 | Test: live push route | testing | 4-6h | P2 | 026 | Alice | 4.0-6.0h (x0.8 x1.25) |
| WI-028 | Live map client component (markers, staleness badge, polling hook) | frontend | 6-8h | P1 | 004, 024 | Carol | 9.0-12.0h (x1.5) |
| WI-029 | Test: live map component | testing | 4-6h | P1 | 028 | Carol (pair Bob) | 9.0-13.5h (x1.5 x1.5) |
| WI-030 | Live Map page: accessible technician list, shell and nav entry | frontend | 5-7h | P1 | 004, 024, 028 | Carol | 7.5-10.5h (x1.5) |
| WI-031 | Test: Live Map page and accessibility | testing | 4-6h | P1 | 030 | Carol (pair Bob) | 9.0-13.5h (x1.5 x1.5) |

### Phase 3: Proximity Dispatch (Feature 3; baseline 43h, adjusted 52.3h)

| ID | Title | Area | Size | Pri | Depends on | Owner | Adjusted |
|----|-------|------|------|-----|------------|-------|----------|
| WI-032 | Assignment write path: assign technician to a service request | backend | 5-7h | P2 | 012 | Bob | 5.0-7.0h (x1.0) |
| WI-033 | Test: assignment write path | testing | 4-5h | P2 | 032 | Alice | 4.0-5.0h (x0.8 x1.25) |
| WI-034 | Proximity ranking library (distance, availability, skill, workload) | backend | 5-7h | P2 | 007, 008, 024 | Alice | 4.0-5.6h (x0.8) |
| WI-035 | Test: proximity ranking | testing | 4-6h | P2 | 034 | Bob | 5.0-7.5h (x1.25) |
| WI-036 | GET suggested-technicians API | backend | 5-7h | P2 | 012, 034 | Bob | 5.0-7.0h (x1.0) |
| WI-037 | Test: suggested-technicians API | testing | 4-5h | P2 | 036 | Alice | 4.0-5.0h (x0.8 x1.25) |
| WI-038 | Suggestions UI on request detail page | frontend | 5-7h | P2 | 032, 036 | Carol | 7.5-10.5h (x1.5) |
| WI-039 | Test: suggestions UI | testing | 4-6h | P2 | 038 | Carol (pair Bob) | 9.0-13.5h (x1.5 x1.5) |

### Phase 4: ETA Calculation (Feature 2; baseline 33h, adjusted 40.2h)

| ID | Title | Area | Size | Pri | Depends on | Owner | Adjusted |
|----|-------|------|------|-----|------------|-------|----------|
| WI-040 | ETA provider client with cache and straight-line fallback | backend | 6-8h | P2 | 005, 008, 017 | Alice | 4.8-6.4h (x0.8) |
| WI-041 | Test: ETA client | testing | 5-7h | P2 | 040 | Alice | 5.0-7.0h (x0.8 x1.25) |
| WI-042 | GET ETA API for a request/technician pair | backend | 4-6h | P2 | 012, 024, 040 | Bob | 4.0-6.0h (x1.0) |
| WI-043 | Test: ETA API | testing | 4-5h | P2 | 042 | Alice | 4.0-5.0h (x0.8 x1.25) |
| WI-044 | ETA display on live map and request detail | frontend | 5-7h | P2 | 028, 042 | Carol | 7.5-10.5h (x1.5) |
| WI-045 | Test: ETA display | testing | 4-5h | P2 | 044 | Carol (pair Bob) | 9.0-11.3h (x1.5 x1.5) |

### Phase 5: Customer Notifications (Feature 4; baseline 36.5h, adjusted 34.8h; blocked on PO and legal)

| ID | Title | Area | Size | Pri | Depends on | Owner | Adjusted |
|----|-------|------|------|-----|------------|-------|----------|
| WI-046 | Customer contact and consent fields on service requests | backend | 5-7h | P3 | 007, 010 | Bob | 5.0-7.0h (x1.0) |
| WI-047 | Test: customer contact and consent fields | testing | 4-5h | P3 | 046 | Bob | 5.0-6.3h (x1.25) |
| WI-048 | Notification service: SMS/email provider clients and templates | backend | 6-8h | P3 | 017, 046 | Alice | 4.8-6.4h (x0.8) |
| WI-049 | Test: notification service | testing | 5-7h | P3 | 048 | Alice | 5.0-7.0h (x0.8 x1.25) |
| WI-050 | Notification triggers, delivery log and opt-out | backend | 6-8h | P3 | 010, 042, 046, 048 | Alice | 4.8-6.4h (x0.8) |
| WI-051 | Test: triggers, delivery log and opt-out | testing | 5-7h | P3 | 050 | Alice | 5.0-7.0h (x0.8 x1.25) |

### Phase 6: Route History (Feature 5; baseline 36.5h, adjusted 48.9h; blocked on PO and legal)

| ID | Title | Area | Size | Pri | Depends on | Owner | Adjusted |
|----|-------|------|------|-----|------------|-------|----------|
| WI-052 | Sampling/retention policy and deletion job | backend | 5-7h | P3 | 010 | Alice | 4.0-5.6h (x0.8) |
| WI-053 | Test: retention and deletion | testing | 4-5h | P3 | 052 | Bob | 5.0-6.3h (x1.25) |
| WI-054 | Route history query API with summary (distance, duration) | backend | 6-8h | P3 | 010, 012, 018 | Bob | 6.0-8.0h (x1.0) |
| WI-055 | Test: route history API | testing | 5-7h | P3 | 054 | Bob | 6.3-8.8h (x1.25) |
| WI-056 | Manager route history view | frontend | 6-8h | P3 | 028, 054 | Carol | 9.0-12.0h (x1.5) |
| WI-057 | Test: route history view | testing | 5-7h | P3 | 056 | Carol (pair Bob) | 11.3-15.8h (x1.5 x1.5) |

Phase totals (baseline / adjusted): P0 32 / 32.2, P1 63 / 57.3, P2 83 / 106.8, P3 43 / 52.3, P4 33 / 40.2, P5 36.5 / 34.8, P6 36.5 / 48.9. Total 327 / 372.6. Cumulative adjusted: 32.2, 89.5, 196.3, 248.6, 288.9, 323.7, 372.6.

## 5. Dependency graph

Test items (T) also depend on WI-006 (not drawn).

```
Spikes / no-dependency roots:
 001 ──> 012 ──> 013(T)
 001 ──> 017
 001 ──> 026 ──> 027(T)
 002 ──> 010
 003 ──> 022
 004 ──> 028, 030
 005 ──> 040
 006 ──> every test item (23)
 007 ──> 008, 009, 010, 034, 046
 016 ──> 018

Foundations:
 007 ──> 009 ──> 014 ──> 015(T)
 012 ──> 014
 002, 007 ──> 010 ──> 011(T)

Ingestion and Live Map (Phase 2):
 009, 010, 014, 016, 017 ──> 018 ──> 019(T)
 010, 012 ──> 020 ──> 021(T)
 003, 018, 020 ──> 022 ──> 023(T)
 010, 012, 018, 020 ──> 024 ──> 025(T)
 001, 024 ──> 026
 004, 024 ──> 028 ──> 029(T)
 004, 024, 028 ──> 030 ──> 031(T)

Proximity (Phase 3):
 012 ──> 032 ──> 033(T)
 007, 008, 024 ──> 034 ──> 035(T)
 012, 034 ──> 036 ──> 037(T)
 032, 036 ──> 038 ──> 039(T)

ETA (Phase 4):
 005, 008, 017 ──> 040 ──> 041(T)
 012, 024, 040 ──> 042 ──> 043(T)
 028, 042 ──> 044 ──> 045(T)

Notifications (Phase 5):
 007, 010 ──> 046 ──> 047(T)
 017, 046 ──> 048 ──> 049(T)
 010, 042, 046, 048 ──> 050 ──> 051(T)

Route History (Phase 6):
 010 ──> 052 ──> 053(T)
 010, 012, 018 ──> 054 ──> 055(T)
 028, 054 ──> 056 ──> 057(T)
```

**Hub items (most downstream work):**

| Item | Direct dependents | Why it matters |
|------|-------------------|----------------|
| WI-006 test framework | 23 (all test items) | No test item can finish without it; install it first |
| WI-010 storage layer | 8 (011, 018, 020, 024, 046, 050, 052, 054) | Blocked by WI-002 spike and assumption A6; key-person risk (Alice) |
| WI-012 role guard | 8 (013, 014, 020, 024, 032, 036, 042, 054) | Blocked by WI-001 and an undecided auth approach; every tracking API needs it |
| WI-024 latest locations API | 6 (025, 026, 028, 030, 034, 042) | Gateway from stored data to every consumer |
| WI-007 type reconciliation | 5 (008, 009, 010, 034, 046) | Cheap, no dependencies, unblocks the data model |

**Critical path (longest effort chain):** WI-001 -> 012 -> 014 -> 018 -> 024 -> 028 -> 030 -> 031, about 59h of chained adjusted effort (Alice 22.4h, Bob 6h, Carol 30.75h), reaching the first usable slice (live map and accessible list on simulated data) with tests. The ETA branch (001 -> 012 -> 014 -> 018 -> 024 -> 042 -> 044 -> 045) is about 52.5h.

**Cycle check:** every dependency points from a lower ID to a higher ID, so the graph is acyclic. **No circular dependencies.** Topological order equals ID order.

**Parallel streams after Phase 0:** Alice (storage, auth, ingestion, transport), Bob (types, test framework, consent, PWA client, APIs), Carol (map/list UI once 004 and 024 land; she is idle-waiting on WI-024 for about 40h of upstream work unless the map is built against a mocked API, which is recommended).

## 6. Per-person load

| Member | Items | Adjusted hours | 2-week capacity | Cycles of work |
|--------|-------|----------------|-----------------|----------------|
| Alice | 001, 002, 008-016 (except 006/007/017), 018, 019, 025-027, 033, 034, 037, 040, 041, 043, 048-052 | 137.5h | 48.0h | **2.86** |
| Bob | 003, 005, 006, 007, 017, 020-024, 032, 035, 036, 042, 046, 047, 053-055 | 107.25h | 38.4h | **2.79** |
| Carol | 004, 023, 028-031, 038, 039, 044-045, 056, 057 | 127.9h | 48.0h | **2.66** |
| **Team** | 57 items | **372.6h** | **134.4h** | **2.77** |

Alice: 15 build items 76.0h + 12 test items 61.5h. Bob: 13 build items 76.6h + 5 test items 30.6h. Carol: 6 build items 57.0h + 6 test items 70.9h. Carol's 70.9h of testing is the least efficient allocation (x2.25); moving her tests to Alice (x1.0) would save about 39h but push Alice past 3.5 cycles.

## 7. Capacity answer

**Can this ship in one 2-week cycle? No.**

- Whole-team load is **372.6h against 134.4h**, which is **2.77 cycles** at perfect balance and perfect parallelism.
- Add the planner's 10-15% buffer for unknowns: about 3.1-3.2 cycles. Add code review, rework from PO decisions, and ramp-up on the map library, storage and hosting: realistically **3-4 cycles** (feasibility said 4-5 including native client exclusions, overheads and role gaps).
- Per person, nobody fits: Alice 2.86, Bob 2.79, Carol 2.66 cycles. Alice is the bottleneck and key-person risk (storage, auth, live transport, 25 items).
- Dependencies prevent balanced parallelism: Carol cannot start Live Map UI until WI-004 and a mocked/real WI-024 exist, and nothing in Phase 2+ starts until the Phase 0 spikes and WI-006/WI-010/WI-012 land.
- Indicative slicing (for /CyclePlan, not a plan): Phase 0 + Phase 1 = 89.5h adjusted (0.67 of one cycle, 0.77 with buffer headroom considered). A first cycle could hold Phases 0-1 plus the ingestion and consent items (018-021), roughly 115-120h, leaving no slack for review. The first demoable slice (simulated data, live map plus list) is Phase 0 + 1 + 2 = about 196h, about 1.5 cycles of team capacity, realistically the second cycle.
- Excluded from every number: native mobile client, legal review, PRD revision, provider procurement, code review and deploy overhead, success-metric instrumentation.

Over-commitment guard: a one-cycle scope should be spikes plus WI-006, 007, 009, 010, 012 only, and only if the PO sign-off in section 3.1 lands first.

## 8. Work item details

Conventions for all items: input validated with zod and responses use `{ success: true, data }` / `{ success: false, error }` (team conventions); no secrets in code (keys only in `.env.local`); `npm run lint` and `npm run build` pass; no changes to code marked DELIBERATE VULNERABILITY or `src/lib/legacy/`. Criteria tagged `[A#]` rest on an unsigned assumption; `[PRD]` comes from PRD text; `[TBD-PO]` means a number or rule the PO has not given.

### Phase 0: Spikes

#### WI-001 Spike: hosting target and real-time transport
**Area:** infrastructure | **Size:** 8h box | **Owner:** Alice
## Overview
The PRD says "real-time" but names no hosting target or transport, and the repo has no push code. This spike decides whether SSE is viable or polling is used, and which host runs the app.
## Deliverables
- Decision note (e.g. `docs/specs/tracking-transport-decision.md`) comparing SSE, polling and WebSocket on the candidate host
- Throwaway proof of an SSE or polling route on the chosen host
- Recommendation for auth identity approach given the host
## Definition of Done
- [ ] Decision recorded with chosen transport and host, and the rejected options with reasons
- [ ] Proof route shows updates reach a browser within seconds `[A2]`; latency figure recorded, value TBD by PO `[TBD-PO]`
- [ ] Time-box respected; unresolved questions listed for the PO
- [ ] Spike code is not merged to `src/` (or is clearly marked throwaway); lint/build pass

#### WI-002 Spike: persistent storage engine
**Area:** database | **Size:** 6h box | **Owner:** Alice
## Overview
`seed.json` is read-only and `better-sqlite3` is installed but unused with a stale schema. This spike picks the storage engine that location samples and route history will use.
## Deliverables
- Decision note comparing SQLite on a persistent host vs a hosted database, including webpack-external and serverless implications
- Minimal write/read proof for a location sample
## Definition of Done
- [ ] Engine chosen `[A6]`, with migration approach and backup/retention implications written down
- [ ] Proof writes and reads a sample `{technicianId, lat, lng, accuracy, recordedAt}` and survives a process restart
- [ ] Interaction with WI-001's host verified
- [ ] Time-box respected; no secrets committed

#### WI-003 Spike: PWA geolocation client
**Area:** frontend | **Size:** 8h box | **Owner:** Bob
## Overview
No location source exists. This spike tests whether a browser/PWA client can report position reliably enough for the PRD's tracking, since a native app is out of scope `[A1]`.
## Deliverables
- Prototype page using the browser Geolocation API over HTTPS
- Findings on background behaviour, offline queueing and battery impact
## Definition of Done
- [ ] Findings documented: what works with the screen locked, backgrounded, offline `[PRD: lost GPS/offline behaviour is a validation gap]`
- [ ] Permission-denied and GPS-unavailable states observed and recorded
- [ ] Recommendation: proceed with PWA, or escalate to PO for a native client (changes the whole estimate)
- [ ] Time-box respected

#### WI-004 Spike: map library in Next 14 plus accessible alternative
**Area:** frontend | **Size:** 6h box | **Owner:** Carol (pair with Bob)
## Overview
The PRD requires an "interactive map". The repo has no map library and the app must work in Next 14.2 App Router, where map libraries usually need a client-only dynamic import.
## Deliverables
- Comparison of 2-3 libraries (licence, tile/key restrictions, bundle size)
- Working proof: client component loaded with `ssr: false` showing static markers
- Keyboard-accessible list alternative sketch
## Definition of Done
- [ ] Library chosen with licence and key-handling notes (keys only in `.env.local`)
- [ ] Proof renders in `npm run dev` and `npm run build` without SSR errors
- [ ] List alternative can reach every marker's information by keyboard (CLAUDE.md accessibility)
- [ ] Time-box respected

#### WI-005 Spike: routing/ETA and geocoding provider
**Area:** backend | **Size:** 4h box | **Owner:** Bob
## Overview
ETA needs a routing/traffic provider the PRD does not name. This spike compares options on cost, quota and failure behaviour so the PO can choose.
## Deliverables
- Comparison table of candidate providers, including fallback behaviour when the provider is down
- Recommendation and the cost ceiling question for the PO
## Definition of Done
- [ ] At least two candidates compared on cost, quota, accuracy claims, key handling
- [ ] Fallback design noted (straight-line distance estimate with a "degraded" flag)
- [ ] Open questions for the PO listed (ETA accuracy target `[TBD-PO]`)
- [ ] Time-box respected

### Phase 1: Foundations

#### WI-006 Install test framework
**Area:** testing | **Size:** 4-5h | **Owner:** Bob
## Overview
No test framework exists and CLAUDE.md requires adding dependencies before writing tests. Every test item in this breakdown depends on this.
## Deliverables
- Vitest (or the spike-agreed runner), React Testing Library and MSW as devDependencies
- `npm test` script, config, and one sample test
## Definition of Done
- [ ] `npm test` runs and passes the sample test
- [ ] A sample route-handler test and a sample component test run
- [ ] `npm run lint` and `npm run build` still pass
- [ ] CLAUDE.md Testing section updated to reflect the installed tools (docs only)

#### WI-007 Reconcile types with seed.json and add location types
**Area:** backend | **Size:** 4-6h | **Owner:** Bob
## Overview
Three Technician shapes exist (`src/types/index.ts`, seed.json, `src/lib/seed.ts`). New tracking code must start from one type, derived from the seed shape (string ids like `TECH-001`, `availability` values).
## Deliverables
- Updated Technician and ServiceRequest types matching seed.json
- New `LocationSample` and `TrackingConsent` types
## Definition of Done
- [ ] Types match seed.json fields (`id`, `availability`, `currentLocation`, `skillLevel`)
- [ ] `tsc`/`npm run build` pass with strict mode; all existing imports compile
- [ ] No behaviour changes to existing pages (manual check of technicians and service-requests pages)
- [ ] Type-level checks covered by the build; no stale numeric-id types remain in tracking code

#### WI-008 Site coordinate table and lookup helper
**Area:** database | **Size:** 4-5h | **Owner:** Alice
## Overview
Technician and request locations are free-text building strings with no coordinates. Assuming sites are campus/building locations `[A4]`, a maintained table maps each to lat/lng.
## Deliverables
- Data file of site names to lat/lng for the seed locations
- Lookup helper that returns coordinates or an explicit "unknown site"
## Definition of Done
- [ ] All locations in seed.json technicians and requests resolve or are reported as unknown `[A4]`
- [ ] Unknown/absent locations (e.g. TECH-002, TECH-004 have none) return a typed "unknown", never a guess
- [ ] Unit tests for lookup hit, miss and absent value pass via `npm test`
- [ ] PO confirms sites are campuses, not street addresses `[A4]`

#### WI-009 Location zod schemas and route-param schemas
**Area:** backend | **Size:** 4-6h | **Owner:** Alice
## Overview
Team convention requires zod validation on every API route. This item provides the shared schemas for location payloads, route params and query params, following `service-request-schemas.ts`.
## Deliverables
- `src/lib/location-schemas.ts` with `z.strictObject` payload, id param and query schemas
- Field-error mapping reusing `toFieldErrors`
## Definition of Done
- [ ] Rejects out-of-range lat/lng, missing timestamp, unknown keys `[PRD: zod convention]`
- [ ] Accepts a valid sample; invalid input maps to 400-ready field errors
- [ ] Unit tests for valid, boundary and invalid payloads pass via `npm test`
- [ ] Schema fields match WI-007 types

#### WI-010 Persistent location storage layer
**Area:** database | **Size:** 6-8h | **Owner:** Alice
## Overview
Storage must move off seed.json `[A6]`. This implements the engine chosen in WI-002 with a schema for location samples linked to technicians.
## Deliverables
- Schema and migration for location samples and latest-position lookup
- Storage module with write, latest-per-technician and range-read operations
## Definition of Done
- [ ] Samples persist across process restarts `[A6]`
- [ ] Latest-per-technician and time-range queries return correct results
- [ ] Duplicate and out-of-order samples handled per documented rule
- [ ] Storage tests (WI-011) pass; lint/build pass; no secrets in code

#### WI-011 Test: storage layer
**Area:** testing | **Size:** 4-6h | **Owner:** Alice
## Overview
Automated tests for the storage layer in WI-010, using an isolated test database.
## Deliverables
- Unit/integration tests against a temp database
## Definition of Done
- [ ] Tests cover write, latest-per-technician, range query and restart persistence
- [ ] Edge cases: duplicate sample, out-of-order timestamp, unknown technician id
- [ ] Tests are deterministic (injectable clock) and run via `npm test`
- [ ] No test writes to the real data store

#### WI-012 Auth: role guard for tracking routes
**Area:** backend | **Size:** 6-8h | **Owner:** Alice
## Overview
No route has authentication and live positions would be readable by anyone. This adds a minimal role guard (dispatcher, manager) for all tracking routes; the identity approach follows WI-001 and needs PO/security input.
## Deliverables
- Guard helper returning 401/403 in the standard envelope
- Role definitions for dispatcher, manager (customer and technician roles deferred pending PO)
## Definition of Done
- [ ] Unauthenticated requests to tracking routes get 401; wrong role gets 403 `[PRD gap: access roles undefined, TBD-PO]`
- [ ] Guard reads credentials from env/headers; no secrets in source
- [ ] Guard tests (WI-013) pass
- [ ] Existing routes untouched (deliberate vulnerabilities stay)

#### WI-013 Test: role guard
**Area:** testing | **Size:** 4-6h | **Owner:** Alice
## Overview
Tests for the role guard in WI-012.
## Deliverables
- Tests for each role and the unauthenticated case
## Definition of Done
- [ ] Covers 401, 403 and allowed paths for each role
- [ ] Verifies error responses use the envelope and leak no stack traces
- [ ] Tests run via `npm test` and pass
- [ ] Malformed credential input tested

#### WI-014 Device token auth for ingestion
**Area:** backend | **Size:** 5-7h | **Owner:** Alice
## Overview
Devices posting locations need their own credential, separate from dispatcher roles. This issues and verifies per-device tokens.
## Deliverables
- Token issue/verify/revoke helpers
- Verification helper for the ingestion route
## Definition of Done
- [ ] A token only authorises writes for its own technician id
- [ ] Revoked/expired/malformed tokens rejected with 401
- [ ] Tokens never logged or stored in plain text
- [ ] Tests (WI-015) pass

#### WI-015 Test: device token auth
**Area:** testing | **Size:** 4-5h | **Owner:** Alice
## Overview
Tests for device token handling.
## Deliverables
- Tests for valid, revoked, wrong-technician, expired tokens
## Definition of Done
- [ ] All four token states covered
- [ ] No token appears in test output or logs
- [ ] Run via `npm test` and pass
- [ ] Cross-technician write attempt returns 403

#### WI-016 Feature flag and rollback switch
**Area:** infrastructure | **Size:** 4-5h | **Owner:** Alice
## Overview
The PRD has no rollout or rollback plan and no flag mechanism exists. A simple environment-based flag lets tracking be turned off, falling back to the current phone workflow.
## Deliverables
- Flag helper and `.env.example` entry
- Routes and nav entry honour the flag
## Definition of Done
- [ ] With flag off, tracking routes return 404/disabled envelope and nav item is hidden
- [ ] With flag on, behaviour is normal
- [ ] Unit tests for both states pass via `npm test`
- [ ] Rollback steps written in the PR description `[TBD-PO: rollout plan]`

#### WI-017 Rate limiting helper and provider-key scaffolding
**Area:** backend | **Size:** 4-6h | **Owner:** Bob
## Overview
No rate limiting exists and several provider keys will be needed. This adds a limiter and a safe env-key pattern copied from the Groq wrapper (lazy client, key check, 502 mapping).
## Deliverables
- Per-key rate limiter (reusing the TTL-cache pattern)
- `.env.example` placeholders and a provider-client error type
## Definition of Done
- [ ] Limiter returns 429 in the envelope over the threshold (threshold TBD by PO `[TBD-PO: scale]`)
- [ ] Missing provider key yields a clear server-side error, never exposes the key
- [ ] Unit tests for limit, reset and missing-key paths pass via `npm test`
- [ ] No keys in source or docs

### Phase 2: Ingestion, consent and Live Map

#### WI-018 POST location ingestion endpoint
**Area:** backend | **Size:** 6-8h | **Owner:** Alice
## Overview
The implied "GPS data from mobile devices" needs an endpoint. This accepts validated samples from authenticated devices and writes them to storage.
## Deliverables
- `POST /api/technicians/[id]/location` using WI-009 schemas, WI-014 auth and WI-017 limiter
- Rejection rules for stale, duplicate and out-of-order samples; honours feature flag
## Definition of Done
- [ ] Valid sample returns 201 `{ success: true, data }`; invalid returns 400 with field errors `[PRD: zod convention]`
- [ ] Samples from a technician who has not consented or is off-shift are rejected `[A7]`
- [ ] Unauthenticated/wrong-device requests rejected
- [ ] Ingestion tests (WI-019) pass

#### WI-019 Test: ingestion endpoint
**Area:** testing | **Size:** 5-7h | **Owner:** Alice
## Overview
Route-level tests for WI-018.
## Deliverables
- Handler tests with mocked storage and clock
## Definition of Done
- [ ] Covers 201, 400, 401, 403, 429 and flag-off
- [ ] Edge cases: GPS jitter, duplicate, out-of-order, future timestamp, no consent `[A7]`
- [ ] Run via `npm test` and pass
- [ ] No real storage touched

#### WI-020 Technician tracking consent and on-shift state
**Area:** backend | **Size:** 5-7h | **Owner:** Bob
## Overview
Tracking is limited to on-shift, consenting technicians `[A7]`. This stores and exposes each technician's consent and shift state so ingestion and map respect it.
## Deliverables
- Storage fields and API to opt in, opt out/pause, and read state
- Auth: technician device token may set own consent only
## Definition of Done
- [ ] A technician can pause tracking and the state is honoured immediately `[A7]`
- [ ] Off-shift/no-consent technicians are excluded from map data `[A7]`
- [ ] Changes are validated with zod and logged (who/when) without location data
- [ ] Consent tests (WI-021) pass; legal sign-off on wording noted as open (section 3.2)

#### WI-021 Test: consent and on-shift state
**Area:** testing | **Size:** 4-5h | **Owner:** Bob
## Overview
Tests for WI-020.
## Deliverables
- Handler tests for opt-in, opt-out, shift boundaries
## Definition of Done
- [ ] Opt-in, opt-out, pause and resume covered `[A7]`
- [ ] Cross-technician change attempt rejected
- [ ] Run via `npm test` and pass
- [ ] Default state is "not tracking"

#### WI-022 PWA technician location client page
**Area:** frontend | **Size:** 6-8h | **Owner:** Bob
## Overview
The only location source: a web/PWA page the technician runs `[A1]`. It requests permission, shows tracking state and posts samples.
## Deliverables
- Client page with consent toggle, status indicator and a basic offline queue
- Handling of permission denied and GPS unavailable
## Definition of Done
- [ ] Shows clear tracking on/paused state and lets the technician pause `[A7]`
- [ ] Sends samples with the device token at an interval TBD by PO `[TBD-PO: update interval; A2]`
- [ ] Permission-denied, offline and GPS-loss states handled with visible messages `[PRD gap: offline/GPS loss]`
- [ ] Controls keyboard accessible; tests (WI-023) pass

#### WI-023 Test: PWA location client
**Area:** testing | **Size:** 5-7h | **Owner:** Carol (pair with Bob)
## Overview
Component tests for WI-022 with a mocked geolocation API.
## Deliverables
- RTL tests with mocked `navigator.geolocation` and MSW for the endpoint
## Definition of Done
- [ ] Covers grant, deny, unavailable and pause flows
- [ ] Offline queue flush verified
- [ ] Run via `npm test` and pass
- [ ] Reviewed by Bob (junior owner, x2.25 cost noted)

#### WI-024 GET latest locations API
**Area:** backend | **Size:** 5-7h | **Owner:** Bob
## Overview
Feeds the map with the latest position per active technician. "Active" is undefined in the PRD, so it is defined as on-shift and consenting `[A7]`.
## Deliverables
- `GET /api/technicians/locations` guarded by WI-012
- Staleness field (age of last fix) and a stale threshold
## Definition of Done
- [ ] Returns only on-shift, consenting technicians `[A7]`
- [ ] Each entry has coordinates, accuracy, recordedAt and a stale flag; threshold TBD by PO `[TBD-PO: A2]`
- [ ] Unauthenticated callers get 401
- [ ] Tests (WI-025) pass

#### WI-025 Test: latest locations API
**Area:** testing | **Size:** 4-5h | **Owner:** Alice
## Overview
Tests for WI-024.
## Deliverables
- Handler tests with seeded storage fixtures and a fixed clock
## Definition of Done
- [ ] Covers consent filter, staleness flag, auth and empty result
- [ ] Technician with no samples handled
- [ ] Run via `npm test` and pass
- [ ] Envelope shape asserted

#### WI-026 Live push route (SSE) with polling fallback contract
**Area:** backend | **Size:** 6-8h | **Owner:** Alice
## Overview
Seconds-level updates `[A2]` may need server push. Depending on WI-001, this adds an SSE route; if the host cannot hold connections, the deliverable becomes polling guidance and this item shrinks.
## Deliverables
- SSE route streaming location updates (guarded, flag-aware)
- Documented client contract and fallback to polling `GET`
## Definition of Done
- [ ] Authorised client receives a new sample within seconds of ingestion `[A2]` (figure `[TBD-PO]`)
- [ ] Connection cleanup on client disconnect; no leaked listeners
- [ ] Falls back cleanly when host does not support streaming
- [ ] Tests (WI-027) pass

#### WI-027 Test: live push route
**Area:** testing | **Size:** 4-6h | **Owner:** Alice
## Overview
Tests for WI-026.
## Deliverables
- Stream tests with a fake clock and in-memory source
## Definition of Done
- [ ] Event delivered, heartbeat, disconnect and unauthorised cases covered
- [ ] No timers left running after tests
- [ ] Run via `npm test` and pass
- [ ] Fallback path tested

#### WI-028 Live map client component
**Area:** frontend | **Size:** 6-8h | **Owner:** Carol
## Overview
Feature 1: show all active technicians on an interactive map `[PRD]`. A client-only component using the WI-004 library, fed by a hook that polls WI-024.
## Deliverables
- `LiveMap` client component (`'use client'`, dynamic import `ssr: false`)
- Polling hook with a swappable data source (so SSE from WI-026 can be adopted later)
- Staleness badge per marker
## Definition of Done
- [ ] Each active technician appears at the latest known position `[PRD]`
- [ ] Stale positions are visibly marked, never shown as current `[PRD gap: stale fixes]`
- [ ] Refresh interval configurable; value TBD by PO `[A2, TBD-PO]`
- [ ] Marker info reachable by keyboard; tests (WI-029) pass

#### WI-029 Test: live map component
**Area:** testing | **Size:** 4-6h | **Owner:** Carol (pair with Bob)
## Overview
Component tests for WI-028.
## Deliverables
- RTL tests with MSW-mocked locations API and a stubbed map library
## Definition of Done
- [ ] Covers render, update on refresh, stale badge, empty and error states
- [ ] Hook polling interval and cleanup verified
- [ ] Run via `npm test` and pass
- [ ] Reviewed by Bob

#### WI-030 Live Map page, accessible technician list and nav entry
**Area:** frontend | **Size:** 5-7h | **Owner:** Carol
## Overview
Wraps the map in a server-shell page at `/live-map` with an accessible list alternative and a Navigation entry, following `technicians/page.tsx` card conventions.
## Deliverables
- `src/app/live-map/page.tsx` (server shell) plus list view
- Navigation item; flag-aware
## Definition of Done
- [ ] Dispatcher sees all active technicians in both map and list `[PRD user story 1]`
- [ ] List is fully keyboard operable with semantic HTML and ARIA labels (CLAUDE.md accessibility)
- [ ] Nav stays usable with the extra item
- [ ] Tests (WI-031) pass

#### WI-031 Test: Live Map page and accessibility
**Area:** testing | **Size:** 4-6h | **Owner:** Carol (pair with Bob)
## Overview
Page-level and accessibility tests for WI-030.
## Deliverables
- RTL tests for list, nav and flag-off state; axe-style checks if tooling exists
## Definition of Done
- [ ] List content equals map data; tab order verified
- [ ] Flag off hides nav entry and page
- [ ] Run via `npm test` and pass
- [ ] Manual screen reader and keyboard check noted in PR

### Phase 3: Proximity Dispatch

#### WI-032 Assignment write path
**Area:** backend | **Size:** 5-7h | **Owner:** Bob
## Overview
No endpoint assigns a technician to a request, so Proximity Dispatch cannot complete a dispatch. Suggest-only dispatch `[A3]` still needs the dispatcher to confirm an assignment. Coordinate with CLA-6, which edits the same store and route.
## Deliverables
- PATCH assign endpoint with zod strict body and 404/409 handling
- Store update with assignment and status change
## Definition of Done
- [ ] Dispatcher can assign a technician to an open request; response uses the envelope
- [ ] Invalid ids and already-assigned conflicts rejected
- [ ] Does not break CLA-6 inline priority editing (manual regression check)
- [ ] Tests (WI-033) pass

#### WI-033 Test: assignment write path
**Area:** testing | **Size:** 4-5h | **Owner:** Alice
## Overview
Tests for WI-032.
## Deliverables
- Handler tests with store reset between cases
## Definition of Done
- [ ] Covers success, 400, 404, 409, 401/403
- [ ] Store isolation verified
- [ ] Run via `npm test` and pass
- [ ] Existing priority PATCH still passes

#### WI-034 Proximity ranking library
**Area:** backend | **Size:** 5-7h | **Owner:** Alice
## Overview
Feature 3: rank technicians for a request by distance, availability, skill and workload. "Nearest" (straight-line vs drive time) and "available" are undefined, so this uses straight-line distance and seed `availability` status first `[A3, TBD-PO]`.
## Deliverables
- `src/lib/proximity.ts` ranking function with explicit tie-breaks
- Skill matching using the triage `skillLevel`
## Definition of Done
- [ ] Returns technicians sorted nearest-first, excluding off-duty/unavailable and stale ones `[PRD: nearest available technician]`
- [ ] Technicians without coordinates are listed as unrankable, not dropped silently
- [ ] Does **not** call `src/lib/scheduling.ts` until the midnight bug is fixed (section 3.3)
- [ ] Ranking tests (WI-035) pass

#### WI-035 Test: proximity ranking
**Area:** testing | **Size:** 4-6h | **Owner:** Bob
## Overview
Tests for WI-034.
## Deliverables
- Table-driven tests of ordering and exclusion rules
## Definition of Done
- [ ] Covers ordering, ties, missing coordinates, off-duty, stale fixes, skill mismatch
- [ ] Deterministic with fixed fixtures
- [ ] Run via `npm test` and pass
- [ ] A test documents the scheduling.ts exclusion

#### WI-036 GET suggested-technicians API
**Area:** backend | **Size:** 5-7h | **Owner:** Bob
## Overview
Exposes the ranking for a request. Suggest-only: it never assigns `[A3]`.
## Deliverables
- `GET /api/service-requests/[id]/suggested-technicians` with zod params
## Definition of Done
- [ ] Returns ranked suggestions with distance and reasons `[A3]`
- [ ] Unknown request id returns 404; request without coordinates returns a clear envelope error
- [ ] Guarded by WI-012
- [ ] Tests (WI-037) pass

#### WI-037 Test: suggested-technicians API
**Area:** testing | **Size:** 4-5h | **Owner:** Alice
## Overview
Tests for WI-036.
## Deliverables
- Handler tests with mocked ranking and storage
## Definition of Done
- [ ] Covers 200, 400, 401/403, 404, no-coordinates
- [ ] Asserts no assignment side effect `[A3]`
- [ ] Run via `npm test` and pass
- [ ] Envelope shape asserted

#### WI-038 Suggestions UI on request detail
**Area:** frontend | **Size:** 5-7h | **Owner:** Carol
## Overview
Shows suggested technicians on `service-requests/[id]` with a confirm action that uses WI-032. Coexists with the CLA-6 modal.
## Deliverables
- Suggestions panel component and confirm assignment button
## Definition of Done
- [ ] Dispatcher sees ranked suggestions and confirms one `[A3]`; no auto-assign
- [ ] Loading, error and "no suggestions" states shown
- [ ] Panel is keyboard accessible with labelled controls
- [ ] Tests (WI-039) pass

#### WI-039 Test: suggestions UI
**Area:** testing | **Size:** 4-6h | **Owner:** Carol (pair with Bob)
## Overview
Component tests for WI-038.
## Deliverables
- RTL tests with MSW for both endpoints
## Definition of Done
- [ ] Covers list, confirm success/failure, empty and loading
- [ ] Keyboard-only confirm flow verified
- [ ] Run via `npm test` and pass
- [ ] Reviewed by Bob

### Phase 4: ETA Calculation

#### WI-040 ETA provider client with cache and fallback
**Area:** backend | **Size:** 6-8h | **Owner:** Alice
## Overview
Feature 2: automatic ETA from technician location and traffic `[PRD]`. Wraps the provider chosen after WI-005, using the Groq wrapper and `triage-cache.ts` patterns.
## Deliverables
- `src/lib/eta.ts` provider client, TTL cache, typed error mapped to 502
- Straight-line fallback flagged as degraded when the provider is down or the fix is stale
## Definition of Done
- [ ] Returns ETA minutes for a technician/site pair using coordinates from WI-008
- [ ] Provider failure returns a degraded fallback, not a crash
- [ ] Provider key only from `.env.local`; quota guard honours the limiter
- [ ] ETA accuracy target `[TBD-PO]`; tests (WI-041) pass

#### WI-041 Test: ETA client
**Area:** testing | **Size:** 5-7h | **Owner:** Alice
## Overview
Tests for WI-040.
## Deliverables
- Tests with MSW-mocked provider and injectable clock
## Definition of Done
- [ ] Covers success, cache hit, TTL expiry, provider 5xx/timeout fallback, stale fix
- [ ] No real provider calls; no key in fixtures
- [ ] Run via `npm test` and pass
- [ ] Degraded flag asserted

#### WI-042 GET ETA API
**Area:** backend | **Size:** 4-6h | **Owner:** Bob
## Overview
Exposes ETA for a request to an assigned or candidate technician.
## Deliverables
- `GET /api/service-requests/[id]/eta` with zod params/query
## Definition of Done
- [ ] Returns ETA, degraded flag and last-fix age `[PRD: ETA]`
- [ ] Missing location data returns a clear envelope error
- [ ] Guarded by WI-012; recalculation cadence `[TBD-PO]`
- [ ] Tests (WI-043) pass

#### WI-043 Test: ETA API
**Area:** testing | **Size:** 4-5h | **Owner:** Alice
## Overview
Tests for WI-042.
## Deliverables
- Handler tests with mocked ETA client
## Definition of Done
- [ ] Covers 200, 400, 401/403, 404, degraded and no-location cases
- [ ] Envelope shape asserted
- [ ] Run via `npm test` and pass
- [ ] No provider calls

#### WI-044 ETA display on map and request detail
**Area:** frontend | **Size:** 5-7h | **Owner:** Carol
## Overview
Shows the ETA to the dispatcher on the live map and request detail, labelled when degraded.
## Deliverables
- ETA chip component used in both places
## Definition of Done
- [ ] ETA appears for an assigned technician; degraded estimates are labelled `[PRD gap: provider failure]`
- [ ] Loading and error states handled
- [ ] Accessible text equivalent for screen readers
- [ ] Tests (WI-045) pass

#### WI-045 Test: ETA display
**Area:** testing | **Size:** 4-5h | **Owner:** Carol (pair with Bob)
## Overview
Component tests for WI-044.
## Deliverables
- RTL tests with MSW
## Definition of Done
- [ ] Covers normal, degraded, loading, error
- [ ] Accessible name asserted
- [ ] Run via `npm test` and pass
- [ ] Reviewed by Bob

### Phase 5: Customer Notifications (blocked on PO, legal and provider decisions)

#### WI-046 Customer contact and consent fields
**Area:** backend | **Size:** 5-7h | **Owner:** Bob
## Overview
Requests carry only `reportedBy` (a name), so SMS/email has no destination. This adds contact fields, consent and opt-out, treated as PII `[A5]`.
## Deliverables
- Schema/storage change and zod updates for contact and consent
## Definition of Done
- [ ] Contact data stored only with recorded consent; opt-out honoured `[PRD gap, TBD-PO]`
- [ ] Contact fields are not returned to unauthorised roles
- [ ] Existing request creation still works (regression)
- [ ] Tests (WI-047) pass

#### WI-047 Test: contact and consent fields
**Area:** testing | **Size:** 4-5h | **Owner:** Bob
## Overview
Tests for WI-046.
## Deliverables
- Handler and schema tests
## Definition of Done
- [ ] Covers valid/invalid contact, consent on/off, redaction by role
- [ ] Regression test for existing POST
- [ ] Run via `npm test` and pass
- [ ] No real contact data in fixtures

#### WI-048 Notification service: SMS/email clients and templates
**Area:** backend | **Size:** 6-8h | **Owner:** Alice
## Overview
Feature 4: send ETA updates by SMS/email `[PRD]`. Vendors and channel rules are not chosen; customers get ETA text only `[A5]`.
## Deliverables
- Provider client wrappers and templates for the chosen vendors
- Typed failure handling; keys only from `.env.local`
## Definition of Done
- [ ] Sends an ETA message through the chosen channel in a sandbox/test account `[TBD-PO: vendors]`
- [ ] Message contains ETA text only, no live map link `[A5]`
- [ ] Provider failure returns a typed error, no retries storm
- [ ] Tests (WI-049) pass

#### WI-049 Test: notification service
**Area:** testing | **Size:** 5-7h | **Owner:** Alice
## Overview
Tests for WI-048.
## Deliverables
- MSW-mocked provider tests
## Definition of Done
- [ ] Covers send success, provider error, invalid contact, template rendering
- [ ] No real messages sent in tests
- [ ] Run via `npm test` and pass
- [ ] Secrets absent from fixtures

#### WI-050 Notification triggers, delivery log and opt-out
**Area:** backend | **Size:** 6-8h | **Owner:** Alice
## Overview
Decides when a customer is messaged (trigger events, frequency) and records delivery. Triggers are unknown in the PRD, so the rule set is `[TBD-PO]` and this item is `needs-refinement`.
## Deliverables
- Trigger evaluation on assign and ETA change; delivery log; opt-out check
## Definition of Done
- [ ] Triggers implemented exactly as confirmed by the PO `[TBD-PO]`
- [ ] Opted-out customers never messaged; duplicate sends suppressed
- [ ] Delivery success/failure is logged without exposing contact PII in logs
- [ ] Tests (WI-051) pass

#### WI-051 Test: triggers, delivery log and opt-out
**Area:** testing | **Size:** 5-7h | **Owner:** Alice
## Overview
Tests for WI-050.
## Deliverables
- Trigger and log tests with fake clock
## Definition of Done
- [ ] Covers each trigger, throttle, opt-out and delivery failure
- [ ] Log contents asserted free of raw PII
- [ ] Run via `npm test` and pass
- [ ] Idempotency (no double send) verified

### Phase 6: Route History (blocked on PO and legal)

#### WI-052 Sampling/retention policy and deletion job
**Area:** backend | **Size:** 5-7h | **Owner:** Alice
## Overview
Route history is stored for "optimization and compliance" `[PRD]`, but retention and the meaning of compliance are UNKNOWN. This implements a configurable retention window and deletion job; the value comes from the PO and legal.
## Deliverables
- Retention setting, downsampling rule and a deletion job (scheduled function/script)
## Definition of Done
- [ ] Samples older than the retention window are deleted; window `[TBD-PO, legal]`
- [ ] Deletion is logged by count only, no coordinates
- [ ] Job is idempotent and safe to re-run
- [ ] Tests (WI-053) pass

#### WI-053 Test: retention and deletion
**Area:** testing | **Size:** 4-5h | **Owner:** Bob
## Overview
Tests for WI-052.
## Deliverables
- Tests with fixed clock and fixture samples
## Definition of Done
- [ ] Covers boundary at the retention edge, empty store, re-run
- [ ] Run via `npm test` and pass
- [ ] No real data touched
- [ ] Downsampling rule asserted

#### WI-054 Route history query API with summary
**Area:** backend | **Size:** 6-8h | **Owner:** Bob
## Overview
Feature 5 and the manager story "review route efficiency" `[PRD]`. Returns a technician's route for a day with basic distance and duration. Which efficiency metrics matter (idle time, on-time arrival) is UNKNOWN and `needs-refinement`.
## Deliverables
- `GET /api/technicians/[id]/routes?date=...` with zod params, manager-only guard
- Summary: total distance and duration
## Definition of Done
- [ ] Manager can retrieve a day's route for a technician `[PRD story 3]`; dispatcher/others per PO `[TBD-PO: access]`
- [ ] Date/range validated; large ranges bounded
- [ ] Additional efficiency metrics added only after PO defines them `[TBD-PO]`
- [ ] Tests (WI-055) pass

#### WI-055 Test: route history API
**Area:** testing | **Size:** 5-7h | **Owner:** Bob
## Overview
Tests for WI-054.
## Deliverables
- Handler tests with fixture routes
## Definition of Done
- [ ] Covers 200, 400, 401/403, empty day, bounded range
- [ ] Distance summary verified on a known fixture
- [ ] Run via `npm test` and pass
- [ ] Access control asserted

#### WI-056 Manager route history view
**Area:** frontend | **Size:** 6-8h | **Owner:** Carol
## Overview
A manager page that shows a technician's daily route on the map with the summary figures from WI-054, with a table alternative.
## Deliverables
- `/routes` page (server shell) and client route component reusing the map
## Definition of Done
- [ ] Manager selects technician and date and sees route and summary `[PRD story 3]`
- [ ] Table alternative is keyboard accessible
- [ ] Empty and error states shown
- [ ] Tests (WI-057) pass

#### WI-057 Test: route history view
**Area:** testing | **Size:** 5-7h | **Owner:** Carol (pair with Bob)
## Overview
Component tests for WI-056.
## Deliverables
- RTL tests with MSW and stubbed map
## Definition of Done
- [ ] Covers selection, render, empty, error
- [ ] Keyboard-only flow verified
- [ ] Run via `npm test` and pass
- [ ] Reviewed by Bob

## 9. Risks for planning

| Risk | Detail | Mitigation |
|------|--------|-----------|
| Key-person: Alice | 25 items, 2.86 cycles; owns storage, auth, transport | Pair Bob on 010/012; Bob reviews; avoid giving her UI |
| Bob at 80% allocation | On-call reduces 38.4h; 2.79 cycles | Keep 003/022 time-boxed; protect from on-call |
| Carol tests are x2.25 | 70.9h of testing for a junior | Pair with Bob; reassign some tests when capacity allows |
| PO decisions late | A1-A7 and UNKNOWN items can change sizes | Hold Phase 3-6 sizing as provisional; revisit after sign-off |
| Estimation confidence LOW | 4-8h items on an unvalidated PRD | Add 10-15% buffer; re-estimate after spikes |
| Provider/legal lead time | Phases 5-6 cannot start without them | Do not schedule P3 items until sign-off |
| Merge conflict with CLA-6 | WI-032/038 touch CLA-6 files | Sequence after CLA-6 merge |

## 10. Linear sync

**Dry run, nothing created.** No issues, labels, dependencies or initiative links were created in Linear or any tracker. When the preconditions in section 3 are met and the PRD is revised, re-run `/Breakdown` without `dryRun` (and then `/CyclePlan`).
