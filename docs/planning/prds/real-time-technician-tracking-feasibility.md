---
prd: real-time-technician-tracking
team: "2 BE, 1 FE"
timeline: "2 weeks"
assessedAt: 2026-12-18
feasibility: LOW
recommendation: DEFER
totalPersonDays: 98
timelineFit: "NO (about 3.3x capacity; 4 to 5 two-week sprints for the full PRD)"
---

# Feasibility Report: real-time-technician-tracking

> **BANNER: This assessment inherits an enrichment that ran on a `needs-revision` PRD (validation 24%, implementability 15%) by user override (training).** No acceptance criteria, security section, NFRs, location source or named providers exist. Open PO questions were NOT answered here. The enrichment's labelled "ASSUMPTION (needs PO sign-off)" items are carried below as conditions, not facts. All numbers are provisional, confidence LOW.

Team: 2 BE, 1 FE (supplied)
Source: supplied by the caller. Roster cross-check not possible: `knowledge/team/team-roster.md` does not exist (only `knowledge/team/team-roster.md.template` and `README.md`). Per the task's error handling, no team data was fabricated; the supplied team is used at baseline velocity 1.0 (no `velocityFactor` weighting, no proficiency multipliers). Mismatch note: none can be determined; the real team may differ.
Timeline: 2 weeks (10 working days)

## Technical Feasibility: LOW (for the full PRD in 2 weeks)

Rating logic against the task thresholds (HIGH = prerequisites achievable, risks manageable, capacity; LOW = significant blockers, high risks, insufficient capacity):
- The stack can eventually host this (Next.js 14, zod, envelope and cache patterns are reusable), so it is not a REJECT. Open-ended technical feasibility alone would be MEDIUM.
- But 7 HIGH risks from the enrichment (H1 to H7) are unresolved, six of them are blockers no engineer on this team can close (location source, storage and hosting, privacy and legal, auth, provider choices, coordinates), and capacity is about 30% of need. That is LOW.

## Estimate method (task file gap, stated explicitly)

`.claude/tasks/technical-feasibility.md` defines no T-shirt to person-day table, no overhead percentages and no report body beyond the command's format. The mapping below is therefore **this assessment's own assumption**, to be replaced if the team has a standard.

Assumed T-shirt to person-day mapping (baseline 1.0 velocity, one mid-level engineer in their primary area):

| Size | Person-days used |
|------|------------------|
| S | 3 |
| M | 8 |
| L | 20 |
| XL | 40 |
| "L-XL" or "M-L" | midpoint, rounded down where the sizing relies on reuse of existing patterns |

Applied to the enrichment's per-area sizes (section 6 of the enrichment):

| Area | Enrichment size | Mapping applied | Person-days |
|------|-----------------|-----------------|-------------|
| Backend | L-XL | L to XL, midpoint 30 | 30 |
| Frontend | M-L | M to L, midpoint 14 | 14 |
| Mobile/client (PWA lower bound) | L-XL, or out of scope | PWA only (ASSUMPTION), low end of L | 15 |
| Infrastructure (DevOps) | L | L, reduced from 20 because BE already carries DB schema work | 15 |
| QA/Testing | not sized in enrichment | 25% of BE+FE+Mobile build (59) | 15 |
| Compliance/legal | Unsized | excluded, not engineering | 0 (excluded) |

Overhead rules applied (assumed, not from task file): code review 10% of build effort (BE+FE+Mobile = 59) = 6 days; deployment and release coordination 5% of build effort = 3 days (DevOps carries the environment work, this covers release coordination). Testing overhead is the QA line above.

Sanity check: 98 person-days equals about 33 engineer-weeks across 3 engineers, about 10 to 11 calendar weeks, which matches the enrichment's "likely 10 weeks" (range 6 to 16+). Native mobile client and legal review are excluded exactly as in the enrichment.

## Resource Estimate

| Role | Person-days | Note |
|------|-------------|------|
| Backend | 30 | storage, ingestion API with auth, push or polling, ETA/geocoding clients, notification service, retention job |
| Frontend | 14 | live map (first real-time client component), staleness UI, suggestion UI, route-history view, accessible list fallback |
| Mobile/client (PWA) | 15 | **No such role on the team.** Technician-side geolocation client does not exist; falls on the FE, which is already over capacity |
| DevOps | 15 | **No such role on the team.** Database, long-lived-connection hosting, HTTPS, secrets, scheduled jobs, flags |
| QA/Testing | 15 | **No such role on the team.** Also includes installing a test framework (none exists; CLAUDE.md says add dependencies first) |
| Code review overhead | 6 | |
| Deploy/release overhead | 3 | |
| **Total** | **98** | optimistic about 65, pessimistic 150+ (native client or compliance rework not included) |

Roles missing from the supplied team: **QA, DevOps and mobile/client**. About 45 of the 98 person-days (DevOps 15, QA 15, mobile 15) sit in roles nobody holds, so 2 BE and 1 FE would absorb them, and nobody has stated proficiency in them (roster missing, so no out-of-area multiplier such as x1.25 to x1.5 could be applied; real cost is likely higher, which is why the pessimistic bound is 150+).

## Timeline Fit: NO

- Available: 10 working days x 3 engineers = 30 person-days (at 100% allocation, before meetings and leave).
- Required: 98 person-days, so 3.3x the available capacity.
- By role: BE capacity is 20 days against 30 BE + 15 DevOps + part of QA; FE capacity is 10 days against 14 FE + 15 PWA client = 29 (2.9x).
- **Sprints needed (2-week): about 4 for the full PRD (98 / 30 = 3.3, rounded up), realistically 4 to 5** once ramp-up on the map library, DB and hosting is added, and once the three missing roles are accounted for. This assumes every PO decision and infra prerequisite is resolved before sprint 1; it excludes native mobile and legal review. If the PRD is revised first and prerequisites take 1 to 2 sprints of lead time, calendar time is 5 to 7 sprints.
- Within a single 2-week sprint only a thin slice is achievable (see suggestion below).

## Integration Touchpoints

Complexity score: **8/10** (many new integration points, nearly all external or net-new).

| # | Touchpoint | Type | Risk | Note |
|---|------------|------|------|------|
| 1 | Technician-side location client (PWA/browser geolocation) | New, none exists | HIGH | Sole source of data; requires HTTPS; owner undefined (H1) |
| 2 | Location store and persistent DB | New | HIGH | `src/data/seed.json` is read-only; `src/lib/service-request-store.ts:5-8` is in-memory and per-instance; `better-sqlite3` unused with a stale schema (`src/lib/seed.ts:9-12`) (H2) |
| 3 | Live push (SSE) or polling | New | HIGH | No push code in `src/`; hosting for long-lived connections unknown (H5) |
| 4 | Auth for dispatcher access and device ingestion | New | HIGH | None anywhere; `/api/technicians` is anonymous (`src/app/api/technicians/route.ts:4-6`) (H4) |
| 5 | Map library and tiles | External, unchosen | MEDIUM | SSR issue needs `ssr: false` dynamic import in Next 14 (L2); licence and key restrictions |
| 6 | Geocoding / site coordinate table | External or new data | HIGH | Locations are free text ("Building A - Basement Level"); no coordinates on technicians or requests (H6) |
| 7 | Routing/traffic ETA provider | External, unchosen | MEDIUM-HIGH | Cost/quota, outage fallback, stale-fix handling unknown (M3) |
| 8 | SMS and email providers | External, unchosen | HIGH | No customer phone/email in data model (only `reportedBy` name); consent and opt-out (M1) |
| 9 | `src/lib/scheduling.ts` availability | Internal, known bug | MEDIUM | Midnight-crossing bug at lines 57-66; no schedule data in seed (M4) |
| 10 | Zod schemas and `{ success, data }` envelope (`src/lib/service-request-schemas.ts`, `src/app/api/service-requests/route.ts`) | Internal, stable | LOW | Reusable; team convention (CLA-5) |
| 11 | `src/lib/triage-cache.ts`, `src/lib/groq.ts` provider-wrapper pattern | Internal, stable | LOW | Templates for ETA cache and provider clients |
| 12 | Assignment write path for requests | Internal, missing | MEDIUM | Only a priority PATCH exists (`src/app/api/service-requests/[id]/route.ts`); Proximity Dispatch can only suggest (M8) |
| 13 | `src/types/index.ts` vs seed.json vs `seed.ts` | Internal, drifted | MEDIUM | Three Technician shapes (M5) |
| 14 | Navigation, technicians page, request detail page | Internal, stable | LOW | Adds a nav entry; layout overflow (L1) |

No cross-team coordination estimate is possible: owners for mobile client, infra and legal are not named.

## Prerequisites

1. **PRD revision and re-validation** (PO, plus about 1 to 2 days of engineering input): acceptance criteria, security and privacy section, location source, NFRs, scope and out-of-scope, re-dated timeline. Blocking.
2. **Legal and privacy sign-off** on employee location tracking and customer messaging (consent, retention, access roles). Not an engineering task; owner and lead time unknown. Blocking for any real location data.
3. **Decision on storage and hosting target** (DevOps/BE, spike about 2 days): persistent DB choice (activate `better-sqlite3` on a persistent host vs a hosted DB) and whether long-lived connections (SSE) are possible. Blocking.
4. **Auth approach decided and a minimal implementation** before any location endpoint ships (BE, about 3 to 5 days, included in the BE estimate).
5. **Coordinates data**: a campus/site coordinate table, or coordinates captured at request creation (PO plus BE, about 1 to 2 days); depends on ASSUMPTION that sites are campuses.
6. **Provider decisions, accounts and keys** (map tiles, routing/traffic, geocoding, SMS, email) with cost ceilings; keys only in `.env.local` per CLAUDE.md. Blocked on PO and vendors; not obtainable by engineering.
7. **Test framework installed** (Vitest or Jest, React Testing Library, MSW per CLAUDE.md; BE/FE, about 1 to 2 days) since none exists.
8. **Dependent work: `src/lib/scheduling.ts` midnight bug** must be fixed before Proximity Dispatch relies on availability (about 0.5 to 1 day). Note: this is Session 5 exercise material; this report does not modify it, and a fix belongs to that exercise or an explicit task.
9. **Type reconciliation** of `src/types/index.ts` with the seed shape (about 1 day).
10. **Spikes (about 4 to 5 days total)**: (a) SSE vs polling on the chosen host, 1 to 2 days; (b) PWA geolocation in background/offline and battery behaviour, 2 days; (c) map library in Next 14 App Router with `ssr: false` and keyboard-accessible list alternative, 1 day.
11. **Feature flag / rollout mechanism**: none exists; needed for pilot and rollback (about 1 day, DevOps).

## Risk Summary

- RED: Location source does not exist and no owner for the technician client (H1). Entire feature blocked without it.
- RED: No persistent storage and unknown hosting for push; real-time delivery unproven (H2, H5).
- RED: Employee-location privacy, consent, retention and legal requirements undefined (H3); live positions would be anonymously readable with no auth layer (H4).
- RED: No coordinates for technicians or requests; free-text locations cannot drive map, ETA or nearest-technician (H6).
- RED: PRD has no acceptance criteria or NFRs (validation 24%, implementability 15%), so the estimate itself is unreliable and "done" cannot be verified (H7).
- RED: Team lacks QA, DevOps and mobile roles, about 45 of 98 person-days sit in them, and the roster file needed to weight for velocity and proficiency is missing.
- AMBER: Provider cost, quota and outage behaviour unknown; no rate limiting exists (M3).
- AMBER: Customer contact data and consent do not exist (M1); notifications blocked on PO.
- AMBER: Availability logic unreliable (scheduling bug, M4); assignment write path missing (M8); type drift (M5).
- AMBER: Ingestion volume unbounded (M6); no test framework (M7); GPS vs manual status conflict undefined (M9).
- AMBER: Secrets and map-key exposure (M2).
- GREEN: zod validation and envelope patterns exist and are reusable (`src/lib/service-request-schemas.ts`, `src/app/api/service-requests/route.ts`).
- GREEN: Provider-wrapper (`src/lib/groq.ts`) and TTL cache (`src/lib/triage-cache.ts`) patterns reduce routine integration cost.
- GREEN: Navigation, table/card UI and page conventions are stable (L1, L2, L4 are minor).

## Recommendation: DEFER

Do not commit this PRD to a 2-week plan, and do not proceed to `/Breakdown` or `/CyclePlan` on it as written (consistent with the enrichment's recommendation). Not REJECT: the business problem is clear and the stack can eventually support it.

Conditions to move from DEFER to PROCEED:
1. Revise the PRD against both validation reports and re-run `/PRDValidate` to at least the 70 threshold (acceptance criteria, security/privacy, location source, NFRs, scope).
2. PO explicitly confirms or replaces each carried assumption (none are accepted by this report):
   - ASSUMPTION: location comes from a PWA/browser client; native app out of scope
   - ASSUMPTION: "real-time" means seconds-level latency (no figure in the PRD, so no latency guarantee)
   - ASSUMPTION: Proximity Dispatch only suggests, never auto-assigns
   - ASSUMPTION: sites are campus/building locations with a maintained coordinate table
   - ASSUMPTION: customers get ETA text only, no live map
   - ASSUMPTION: storage moves off seed.json to a persistent database
   - ASSUMPTION: tracking is limited to on-shift, consenting technicians
3. Legal/privacy sign-off obtained before any real location data is collected.
4. Roster file `knowledge/team/team-roster.md` created (from the template) so capacity can be weighted by `velocityFactor` and proficiency; team gap for QA, DevOps and mobile addressed (add roles, borrow, or reduce scope).
5. Storage, hosting and auth decisions made, and spikes (SSE/polling, PWA geolocation, map in Next 14) completed.
6. Budget for 4 to 5 two-week sprints with the current team, or add capacity (QA, DevOps, a mobile/PWA-capable FE).
7. Re-date the timeline (Q2 2026 has passed).

## What could fit in 2 weeks (SUGGESTION ONLY, not a commitment, not a PRD change)

Only after conditions 1 to 3 are at least decided for the slice. A "Phase 1" prototype with simulated data:
- Simulated or manually posted positions for the 5 seed technicians (no real employee data, which sidesteps H3 for the prototype); coordinates from a small hand-maintained campus table.
- `POST /api/technicians/[id]/location` (zod-validated, envelope, `z.strictObject`) and `GET /api/technicians/locations` backed by a globalThis in-memory store with TTL/staleness (reusing `service-request-store.ts` and `triage-cache.ts` patterns). Interim only; resets on restart. No route history.
- Live Map page: accessible technician list first, plus a client map component (`ssr: false`), polling every N seconds, staleness badge, nav entry.
- Basic tests with a newly installed test framework.
- Explicitly out: auth hardening beyond a documented stub, Proximity Dispatch, ETA, notifications, Route History, native/PWA client.

Rough size, same assumed mapping: BE 8, FE 8, QA 4, review 2, spikes (map in Next 14, polling) 3, total about 25 person-days of 30 available, leaving about 5 days of buffer (tight, and dependent on a map library choice up front). This is a demo-grade slice that proves the UI and ingestion contract; it does not reduce the HIGH risks of the full feature and should not be presented as the MVP without PO agreement.
