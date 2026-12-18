---
prd: real-time-technician-tracking
checklist: implementability
validatedAt: 2026-12-18
threshold: 70
overallScore: 15
result: fail
---

# Implementability Validation: Real-Time Technician Tracking

Scope: implementability only (is there enough detail for engineering to execute). Body of `docs/planning/prds/real-time-technician-tracking.md` only. Codebase glance: Next.js 14 App Router, no database (`src/data/seed.json`), no mobile client, `Technician.current_location` is a free-text string (`src/types/index.ts`), `/api/technicians` returns the seed array, no map, SMS/email, geocoding or traffic dependency installed.

## Scores

| Dimension | Weight | Score | Implementability lens |
|---|---|---|---|
| Problem Statement | 10% | 55 | Problem is clear, but no baseline or quantified impact (current dispatch time, ETA error), so the 30% target cannot be engineered or tested |
| User Definition | 10% | 30 | Three one-line stories. No technician persona, although the technician is the data source and must run the tracking client |
| Acceptance Criteria | 20% | 5 | None. No feature is testable as written |
| Security Considerations | 15% | 0 | Absent, yet the PRD collects continuous location data of employees and sends messages to customers |
| Implementability | 45% | 12 | "Use GPS data from mobile devices. Store location data and display on map." is the entire technical approach |
| **Overall** | 100% | **15 (fail)** | 0.10*55 + 0.10*30 + 0.20*5 + 0.15*0 + 0.45*12 = 14.9 |

Result: below threshold 70. PRD status stays `needs-revision`. Rubric band: 0-59, major rewrite needed.

## Per-feature implementability table

| Feature | What's missing to build it | Blocking? |
|---|---|---|
| Live Map View | Map provider/library and licence; location source and update frequency; "active technician" definition; push mechanism (polling, SSE, WebSocket; Next.js on serverless has constraints); max concurrent technicians and dispatchers; staleness display; role access (who can see whom); no coordinates exist in the data model (`current_location` is a string) | Yes |
| ETA Calculation | Routing/traffic provider (none named) and its cost/quota; ETA accuracy target and refresh cadence; what is computed (technician to customer location); customer addresses are strings so a geocoding step is needed; fallback when provider is down or GPS is stale | Yes |
| Proximity Dispatch | Definition of "nearest" (straight-line vs drive time); definition of "available" (status, shift, workload; ties to `src/lib/scheduling.ts`); suggest-only or auto-assign; tie-breaking and skill matching; the request/response contract; interaction with existing priority triage | Yes |
| Customer Notifications | SMS and email vendors; trigger rules (when, how often, which ETA change threshold); templates; customer contact fields and consent/opt-out; delivery-failure handling; cost limits; PII handling. No customer contact data in the model | Yes |
| Route History | Storage engine and schema (no database exists; seed.json is read-only); sampling interval; retention period; volume estimate; query/report shape for "route efficiency"; "compliance" is undefined; deletion/export rules | Yes |
| Location ingestion (implied by "mobile devices", not listed as a feature) | The client itself: native app, PWA or browser (none exists); ingestion endpoint, payload, auth, zod schema (team convention), batching; offline buffering; GPS loss, low battery, permission denial; technician consent or opt-out | Yes |

## Findings

1. **No client or source of location data.** "GPS data from mobile devices" names no app. The repo has no mobile client. Without it, nothing feeds the system. Biggest single blocker.
2. **No data model.** No entities or fields (technician_id, lat, lng, accuracy, timestamp, source), no relation to existing `Technician` and `ServiceRequest`, no coordinate on customer locations.
3. **No storage decision.** The app has no database (`better-sqlite3` installed but unused). Time-series location writes and route history cannot live in `seed.json`. Choice, hosting and migration are unspecified.
4. **No API or interface contracts.** No endpoints, payloads, error cases. Team conventions (zod validation on every route, `{ success, data }` envelope) are not referenced.
5. **Providers and integrations unnamed.** Map tiles, routing/traffic, geocoding, SMS, email are all unspecified. No cost, quota, API-key handling (secrets belong only in `.env.local`) or vendor-outage behaviour.
6. **No engineering NFRs.** No update frequency, end-to-end latency, ETA accuracy, technician/customer scale, availability, or battery budget for the tracking client.
7. **Edge cases and failure modes absent.** Offline or no-signal technicians, GPS drift, stale locations, device battery drain, technician refusing or pausing tracking (and off-shift behaviour), duplicate or out-of-order updates.
8. **Rollout and rollback absent.** No phasing, feature flag, pilot group, or fallback to the current phone-based workflow. "Q2 2026" is a past date relative to 2026-12-18, so the timeline is stale and carries no milestones.
9. **Testability.** No acceptance criteria per feature; success metrics ("improve customer satisfaction") lack baseline, method and target; the 30% dispatch-time reduction has no baseline or measurement point. No test framework is installed, so test approach is also unplanned.
10. **Security/privacy gap with implementation impact.** Continuous employee location tracking and customer messaging imply consent, retention, access control, encryption and legal requirements that change the design. Nothing is stated.
11. **Open question on scope boundaries.** No "out of scope" (e.g. native app, auto-assignment, historical analytics), so effort cannot be bounded.

## Recommended Actions

1. Decide and document the location source (client type, platform, ingestion endpoint and payload) before any other work.
2. Add a data model section: entities, fields, relations to `Technician`/`ServiceRequest`, and coordinates for customer addresses.
3. Select the storage approach (replacing seed.json for writable, time-series data) with retention.
4. Name providers (map, routing/traffic, geocoding, SMS, email) with cost and quota limits.
5. Define engineering NFRs: update interval, latency, ETA accuracy, concurrent users, availability.
6. Write per-feature acceptance criteria that are testable (given/when/then with numbers).
7. Add edge-case and failure-mode behaviour (offline, GPS loss, battery, opt-out).
8. Add rollout/rollback plan and a re-dated timeline with milestones; consider phasing (map first, notifications later).
9. Add a Security/Privacy section (consent, access roles, retention, compliance) and an Out of Scope section.
10. Add baseline values for the success metrics and how they are measured.
11. Re-run `/PRDValidate` after revision.

## Questions for Product Owner (ordered by impact)

Tags: [ENG] = engineering-specific, new relative to typical general-completeness questions; [GEN] = typical completeness question.

1. [ENG] What client will run on the technicians' devices to report GPS (new native app, PWA/browser, or an existing app), on which platforms, and who owns building it?
2. [ENG] What is the required location update interval and the maximum acceptable delay between a technician moving and the dispatcher seeing it on the map?
3. [ENG] What fields should each location record hold (coordinates, accuracy, timestamp, speed, battery) and should it be linked to a technician and to an active service request?
4. [ENG] Where should location and route history be stored given the app has no database today, and what retention period applies?
5. [ENG] Which providers are approved for map display, routing/traffic ETA, geocoding, SMS and email, and what monthly cost ceiling applies to each?
6. [ENG] How should customer addresses be turned into coordinates, given requests currently store location as free text?
7. [ENG] What scale should the system support at launch and in 12 months (technicians, concurrent dispatchers, location updates per minute)?
8. [ENG] What should happen when a technician is offline, has no GPS signal, has stale data, or has low battery (hide, show last known with age, alert dispatcher)?
9. [ENG] Can technicians pause or decline tracking, and what is the behaviour outside working hours and during breaks?
10. [ENG] What is the required ETA accuracy (for example, within X minutes in Y% of cases), and how often should ETA be recalculated?
11. [ENG] How is "nearest available technician" defined (straight-line or drive time; which statuses count as available; skills; current workload), and does the system only suggest or also auto-assign?
12. [ENG] When should customer notifications be sent (events, ETA-change threshold, maximum frequency), and where do customer phone numbers/emails and opt-out consent come from?
13. [ENG] Should the live view use polling or server push, and is a hosting environment with long-lived connections available?
14. [ENG] What is the rollout plan (feature flag, pilot group, fallback to the phone workflow) and the rollback trigger?
15. [GEN] What authentication, roles and access rules govern who can see technician locations and route history?
16. [GEN] What privacy and legal requirements apply to tracking employees and storing location data (consent, GDPR or local equivalents, retention, deletion)?
17. [ENG] What does "compliance" mean for Route History, and what report or query must managers be able to run to review "route efficiency"?
18. [GEN] What is the current baseline dispatch time and customer satisfaction score, and how will the 30% reduction be measured?
19. [GEN] What are the acceptance criteria for each of the five features?
20. [GEN] What is explicitly out of scope for this release?
21. [GEN] Is "Q2 2026" still the target given today's date, and what are the milestones?
22. [GEN] Who is the technician persona, what are their goals and pain points, and who is the PRD author/owner?
