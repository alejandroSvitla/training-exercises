---
prd: real-time-technician-tracking
depth: standard
enrichedAt: 2026-12-18
overrideFromStatus: needs-revision
complexity: XL
confidence: low
---

# Technical Enrichment: Real-Time Technician Tracking

> **BANNER: This enrichment ran on a PRD with status `needs-revision` (validation 24%, implementability 15%), by explicit user override for the training exercise.** The PRD has no acceptance criteria, security section, NFRs, named providers or location source. Open Product Owner questions were NOT answered by the analyst. Where a requirement is undefined it is listed as an open assumption and widens the estimate. Every working assumption is labelled "ASSUMPTION (needs PO sign-off)". Treat all numbers as provisional until the PRD is revised and re-validated.

Source PRD: `docs/planning/prds/real-time-technician-tracking.md`
Validation: `real-time-technician-tracking-validation.md`, `real-time-technician-tracking-validation-implementability.md`
Codebase evidence: Next.js 14.2.35 App Router, TypeScript strict, zod 4, no database in use, no map/SMS/email/geocoding libraries (`package.json`).

## 1. Current-state findings (code evidence)

| Area | Finding | Reference |
|------|---------|-----------|
| Technician data | Read-only JSON import, 5 technicians; shape is `id` (string `TECH-001`), `availability` (`available`/`on-job`/`off-duty`), `currentLocation` (free text, absent on TECH-002 and TECH-004), `skillLevel`. No coordinates. | `src/data/seed.json` (technicians array), `src/app/technicians/page.tsx:53-58` |
| Technician API | `GET` returns the seed array. No POST/PATCH, no zod, no auth. | `src/app/api/technicians/route.ts:4-6` |
| Service request data | 8 requests; `location` is free text ("Building A - Basement Level"); `assignedTo` field exists; no customer phone/email (only `reportedBy` name). | `src/data/seed.json` (serviceRequests), `src/lib/service-request-schemas.ts:30-37` |
| Mutable state pattern | In-memory store on `globalThis`, resets on restart. Only mutable-data pattern in the repo. | `src/lib/service-request-store.ts:5-19` |
| Type definitions are stale | `Technician`/`ServiceRequest` in `src/types/index.ts` use numeric ids, `available: boolean`, `current_location`; they do not match seed.json (schemas file admits this). | `src/types/index.ts:1-25`, `src/lib/service-request-schemas.ts:4-5` |
| Schema file stale | SQLite seeding uses the old numeric-id shape; `better-sqlite3` is installed, marked external in webpack, but unused. | `src/lib/seed.ts:9-12`, `next.config.mjs` |
| Availability logic | `isTechnicianAvailable` has a known midnight-crossing bug (Session 5 exercise) and takes a `TechSchedule` that nothing in seed data provides. | `src/lib/scheduling.ts:40-76` (bug at 57-66) |
| Streaming/push | No SSE, WebSocket or polling code anywhere. All pages read seed.json or fetch once. | no matches in `src/` |
| Auth | None. The existing service-requests route flags this as a deliberate vulnerability. | `src/app/api/service-requests/route.ts:14-15` |
| Tests | No test framework or script. | `package.json:5-10` |
| Client components | Only 4 `'use client'` files; the map and live view would be the first real-time client UI. | `src/components/Navigation.tsx:1`, `src/app/ai-triage/page.tsx:1` |

## 2. Technical Notes

### 2.1 Reusable patterns

| Pattern | Path | Use for |
|---------|------|---------|
| zod schemas file + `toFieldErrors` + 400 on failure | `src/lib/service-request-schemas.ts:43-56`, `src/app/api/service-requests/[id]/route.ts:10-36` | Location ingestion payload, route params, query params (team convention, CLA-5) |
| `{ success, data }` / `{ success: false, error, fields }` envelope | `src/app/api/service-requests/route.ts:29-33,66` | All new endpoints |
| `z.strictObject` for PATCH bodies | `src/lib/service-request-schemas.ts:62` | Rejecting unknown keys in location payloads |
| globalThis-backed in-memory store | `src/lib/service-request-store.ts:8-19` | Interim latest-location store for a prototype (not for Route History) |
| TTL + max-size in-memory cache with injectable clock | `src/lib/triage-cache.ts:17-60` | Staleness handling, ETA result caching, provider-call throttling; injectable `now` helps tests |
| Server-side SDK wrapper with lazy client and env-key check, typed error class mapped to 502 | `src/lib/groq.ts:32-45, 24-30`, `src/app/api/ai/triage/route.ts:41-52` | Template for map/routing/geocoding/SMS provider clients and their failure mapping |
| Card/table UI conventions with Tailwind | `src/app/technicians/page.tsx`, `src/components/service-requests/ServiceRequestsTable.tsx` | Technician list overlay, status chips |
| Navigation item list | `src/components/Navigation.tsx:6-12` | Adding a Live Map entry |
| Triage skillLevel and category output | `src/lib/groq.ts:77`, `src/lib/triage-schemas.ts` | Skill matching input for Proximity Dispatch |

### 2.2 Patterns to avoid

| What | Path | Why |
|------|------|-----|
| Legacy handler | `src/lib/legacy/service-request-handler.ts` (`any`, callbacks, `var`, string-built SQL at ~158, hardcoded key at ~279-281) | Exercise material, deliberate vulnerabilities. Do not copy and do not touch. Not imported anywhere. |
| `scheduling.ts` availability as-is | `src/lib/scheduling.ts:40-76` | Known bug (returns `true` off-duty when window crosses midnight). Proximity Dispatch must not depend on it unless the exercise fix is made first. Flagged only; not modified here. |
| `src/types/index.ts` Technician/ServiceRequest | `src/types/index.ts:1-25` | Out of sync with seed.json; new tracking types should derive from the seed shape or the types should be reconciled first. |
| `src/lib/seed.ts` schema | `src/lib/seed.ts` | Numeric ids and old columns; conflicts with seed.json ids (`TECH-001`). |
| Verbose error/stack exposure | `src/app/api/service-requests/route.ts:107-115`, `src/app/api/ai/triage/route.ts:54-70` | Deliberate vulnerabilities; a location API must not leak stacks or provider keys. |
| Module-level in-memory state for multi-instance data | `src/lib/service-request-store.ts` | Breaks on serverless or multiple instances; unsuitable for location history. |

### 2.3 New patterns required (no precedent in repo)

1. Persistent, writable, time-series storage (the repo has none).
2. Server-to-browser live updates (SSE or polling route; none exists).
3. Client-side map component (new dependency, `'use client'`, tile/licence handling).
4. Authenticated device-to-server ingestion (no auth anywhere today).
5. Outbound notification service with consent/opt-out and delivery tracking.
6. Geocoding step (addresses are free text; coordinates do not exist).
7. Test framework (none installed; CLAUDE.md says add dependencies first).
8. Role-based access (dispatcher/manager/customer/technician).

## 3. Requirement-to-Component Mapping

| Req | Feature | Existing touchpoints | New components needed | Blocking unknowns |
|-----|---------|----------------------|------------------------|-------------------|
| F0 (implied) | Location ingestion | none; closest is `/api/service-requests/[id]` PATCH pattern | `POST /api/technicians/[id]/location` with zod schema in `src/lib/location-schemas.ts`; auth for devices; location store (`src/lib/location-store.ts`); rate limiting; tracking client (PWA, native app, or none) | Client type and owner; update interval; auth; consent; offline buffering |
| F1 | Live Map View | `src/app/technicians/page.tsx`, `src/app/api/technicians/route.ts`, `Navigation.tsx` | `src/app/live-map/page.tsx` (server shell) + client `LiveMap` component; map library; `GET /api/technicians/locations` (latest per technician) or SSE `GET /api/tracking/stream`; staleness badge; extend technician type with `lat/lng/accuracy/recordedAt` | "real-time" latency; "active" definition; map provider and licence; access roles; push vs polling |
| F2 | ETA Calculation | none | Routing/traffic provider client (`src/lib/eta.ts`), geocoding of request `location` strings, ETA cache (reuse `triage-cache.ts` shape), fallback when provider is down or fix is stale | Provider, accuracy target, recalculation cadence, cost/quota; request coordinates do not exist |
| F3 | Proximity Dispatch | `assignedTo` in seed requests, `availability` in technicians, `skillLevel`, triage `skillLevel` in `src/lib/groq.ts:77`, `src/lib/scheduling.ts` | `src/lib/proximity.ts` ranking (distance, availability, skill, workload), `GET /api/service-requests/[id]/suggested-technicians`, UI on request detail page (`src/app/service-requests/[id]/page.tsx`), assignment mutation (no assign endpoint exists) | "nearest" (straight-line vs drive time), "available", suggest vs auto-assign; assignment write path is missing; scheduling bug |
| F4 | Customer Notifications | none; requests carry only `reportedBy` name | SMS/email provider clients, templates, trigger logic (event on assign/depart/ETA change), customer contact + consent fields on requests, delivery log, opt-out | Vendors, triggers, thresholds, consent source, contact data (does not exist), cost, PII handling |
| F5 | Route History | none | Persistent storage and schema, sampling policy, retention/deletion job, query API and manager report view (`/routes` page), export | Storage engine, retention, meaning of "compliance", what "route efficiency" metrics are, privacy law |

Missing user-story coverage: Feature 3 has no story; the technician persona is absent (validation report).

## 4. Risk Flags

### HIGH

| # | Risk | Evidence | Mitigation direction |
|---|------|----------|----------------------|
| H1 | **No location source.** Nothing in the repo can produce GPS data; PRD names no client. Entire feature is blocked without a technician-side client. | `package.json` (no mobile/PWA deps); `src/data/seed.json` technicians have text-only `currentLocation` | PO decision on PWA vs native vs third-party; budget separately |
| H2 | **No persistent storage.** Seed JSON is read-only; in-memory store resets on restart and is per-instance. `better-sqlite3` is installed but unused, marked webpack-external, and its seed schema is stale. SQLite file storage is unsuitable on serverless hosts. | `src/lib/service-request-store.ts:5-8`, `src/lib/seed.ts:9-12`, `next.config.mjs` | Decide storage and hosting first (SQLite on a persistent host vs Postgres/time-series service); schema migrations are new work |
| H3 | **Privacy and legal exposure.** Continuous employee location tracking and customer messaging with no consent, retention or access rules (GDPR/employee-monitoring law possible). | PRD has no security section (validation score 0); `src/app/api/technicians/route.ts:4-6` is open to any caller | Legal/PO sign-off before build; consent, retention and deletion are design inputs, not add-ons |
| H4 | **No authentication/authorization anywhere**, and new endpoints would expose live employee positions. Existing routes accept anonymous calls. | `src/app/api/service-requests/route.ts:14-15` (documented vulnerability), `src/app/api/technicians/route.ts` | Auth layer (new work) before any location endpoint ships; device auth for ingestion |
| H5 | **Real-time delivery on the current runtime is unproven.** No SSE/WebSocket exists; long-lived connections are restricted on serverless Next.js hosting; hosting target is unknown. | no push code in `src/`; `next.config.mjs` has no deployment config | Start with polling; decide hosting; spike SSE |
| H6 | **No coordinates on either side.** Technician `currentLocation` and request `location` are free-text building/floor strings; ETA, nearest and map all need lat/lng. Geocoding "Building A - 3rd Floor" is not meaningful with a public geocoder (indoor/campus data). | `src/data/seed.json`; `src/app/technicians/page.tsx:53-58`; `src/types/index.ts:24` | Campus coordinate table, or coordinates captured at request creation; PO to say whether sites are campuses (likely, per seed) or street addresses |
| H7 | **Undefined acceptance criteria and NFRs** make the estimate itself unreliable (19 plus 22 open PO questions). | validation reports | Revise PRD and re-validate before planning |

### MEDIUM

| # | Risk | Evidence |
|---|------|----------|
| M1 | Customer contact data and consent do not exist; `reportedBy` is a name only. SMS/email needs schema, consent and PII handling. | `src/lib/service-request-schemas.ts:36`, seed requests |
| M2 | Secrets: map/routing/SMS keys must live only in `.env.local`; a legacy file already hardcodes a key (training). Map tile keys exposed to browser need domain restriction. | `src/lib/legacy/service-request-handler.ts` (~279-281), CLAUDE.md conventions |
| M3 | Provider cost/quota and outage behaviour unknown (traffic ETA, SMS). No rate-limiting exists; the AI route is already flagged as unthrottled. | `src/app/api/ai/triage/route.ts:6-8` |
| M4 | Availability logic is unreliable: scheduling bug and no schedule data for technicians; PRD "available" undefined. | `src/lib/scheduling.ts:57-66` |
| M5 | Type drift: three representations of Technician (types file, seed.json, SQLite seed). New work picks one or compounds the confusion. | `src/types/index.ts:16-25`, `src/lib/seed.ts:10`, seed.json |
| M6 | Location ingestion volume: N technicians x samples/min unbounded by PRD; write amplification and map refresh load unknown. | PRD has no scale figures |
| M7 | No test framework; a location pipeline (ordering, duplicates, stale fixes, GPS jitter) needs automated tests. | `package.json:5-10`; CLAUDE.md Testing |
| M8 | Assignment write path missing: no endpoint assigns a technician to a request, so Proximity Dispatch can only suggest. | `src/app/api/service-requests/[id]/route.ts` only handles priority PATCH |
| M9 | Manual status vs GPS status can disagree; PRD does not say which wins. | PRD Problem Statement |

### LOW

| # | Risk | Evidence |
|---|------|----------|
| L1 | Navigation grows from 5 to 6-7 items; layout may overflow. | `src/components/Navigation.tsx:6-12` |
| L2 | Map library SSR issues (needs dynamic import with `ssr: false` in Next 14 client components). | Next.js 14.2.35; no precedent in repo |
| L3 | Timeline "Q2 2026" has passed; no milestone anchors. | PRD Timeline |
| L4 | Accessibility: a map is hard to use by keyboard/screen reader; CLAUDE.md requires keyboard access, so a list alternative is needed. | CLAUDE.md Accessibility |

## 5. Dependency Map

### Internal
- `src/data/seed.json` (technicians, serviceRequests; shape must be extended or replaced)
- `src/app/api/technicians/route.ts` (extend or sibling routes)
- `src/app/api/service-requests/` (assignment, detail page integration)
- `src/lib/service-request-store.ts` (pattern for interim store; assignment mutation)
- `src/lib/service-request-schemas.ts` (zod conventions, `toFieldErrors`)
- `src/lib/triage-cache.ts` (cache pattern), `src/lib/groq.ts` (provider wrapper pattern, triage `skillLevel`)
- `src/lib/scheduling.ts` (availability; bug)
- `src/app/technicians/page.tsx`, `src/app/dashboard/page.tsx`, `src/app/service-requests/[id]/page.tsx`
- `src/components/Navigation.tsx`
- `src/types/index.ts` (reconcile)

### External (none installed today; all are candidates, none chosen by the PRD)
- Map library/tiles (e.g. Leaflet/MapLibre/Mapbox/Google Maps): ASSUMPTION (needs PO sign-off) that a provider will be chosen by PO.
- Routing/traffic ETA provider and geocoding provider.
- SMS provider and email provider.
- Persistent datastore client (replacing or activating `better-sqlite3`, or a hosted DB).
- Auth library or identity provider.
- Test tooling (React Testing Library, MSW per CLAUDE.md) as a new devDependency set.
- Device-side: browser Geolocation API/PWA or native SDK.

### Infrastructure
- Hosting target with support for long-lived connections or a polling budget (undecided).
- Database and backups, retention/deletion jobs (cron or scheduled function).
- Secrets management (`.env.local` for local, platform secrets for deploy).
- HTTPS (mandatory for browser geolocation and for location transport).
- Observability for ingestion lag and provider failures; feature flag mechanism for rollout (none exists).

## 6. Complexity Estimate

**Overall: XL** (scale in `.claude/tasks/prd-enrichment.md`: XL = 4+ weeks, architectural change, high uncertainty). Confidence: **low**.

| Area | Size | Rationale |
|------|------|-----------|
| Backend | L-XL | New storage, ingestion API, auth, ETA/geocoding/notification integrations, retention jobs. Reusable zod/envelope patterns reduce routine endpoint cost only. |
| Frontend | M-L | Live map (new client-component pattern, library), staleness UI, suggestion UI on request detail, route-history/report view, accessible list fallback. |
| Infrastructure | L | Database, hosting for push, secrets, HTTPS, jobs, flags. Nothing exists today. |
| Mobile/client | L-XL, or out of scope | Technician tracking client does not exist; PWA is the lower bound, native app the upper. Excluded from the overall figure if PO assigns it to another team: ASSUMPTION (needs PO sign-off). |
| Compliance/legal | Unsized | Consent, retention and access rules can change design; not an engineering estimate. |

Estimate (engineering only, excluding native mobile app and legal review, assuming one small team): optimistic 6 weeks, likely 10 weeks, pessimistic 16+ weeks. With a native client the pessimistic bound has no useful ceiling.

**Uncertainty rating: HIGH.** Drivers:
1. Location source undecided (H1).
2. Storage and hosting undecided (H2, H5).
3. No acceptance criteria, NFRs or security requirements (H3, H4, H7).
4. Provider choices and cost limits unknown.
5. Coordinate data absent on both technicians and requests (H6).
6. Scope boundaries absent (out of scope, phasing).

Suggested phasing to reduce risk (suggestion only, not a PRD change): Phase 1 map with simulated or PWA-reported positions and polling; Phase 2 proximity suggestion; Phase 3 ETA; Phase 4 notifications and route history after privacy decisions.

## 7. Open Assumptions Requiring PO Sign-off

1. ASSUMPTION (needs PO sign-off): Location comes from a technician-side web/PWA client reporting browser geolocation; native app is out of scope.
2. ASSUMPTION (needs PO sign-off): "Real-time" means a dispatcher-visible delay measured in seconds, not minutes; no figure is stated by the PRD, so the estimate carries no latency guarantee.
3. ASSUMPTION (needs PO sign-off): Proximity Dispatch only suggests; it does not auto-assign.
4. ASSUMPTION (needs PO sign-off): Sites are campus/building locations (per seed data) so coordinates can come from a maintained site table rather than street geocoding.
5. ASSUMPTION (needs PO sign-off): Customers receive ETA text only, not a live map.
6. ASSUMPTION (needs PO sign-off): Storage will move off seed.json to a persistent database chosen by engineering and PO.
7. ASSUMPTION (needs PO sign-off): Tracking is limited to on-shift technicians who consent.
8. UNKNOWN (no assumption made): retention period, meaning of "compliance", ETA accuracy target, notification triggers and channel, scale, rollout and rollback plan, who may see route history, baseline dispatch time and CSAT metric.

## 8. Recommendation

Do not move to `/Breakdown` or `/CyclePlan` on this PRD as written. Revise the PRD against the validation reports (acceptance criteria, security/privacy, location source, storage, providers, scope), re-run `/PRDValidate`, then refresh this enrichment. Until then, use this report for risk awareness and PO discussions only.
