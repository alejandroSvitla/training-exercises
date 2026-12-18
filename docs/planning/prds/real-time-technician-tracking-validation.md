---
prd: real-time-technician-tracking
checklist: all
validatedAt: 2026-12-18
threshold: 70
overallScore: 24
result: needs-revision
---

# Validation Report: Real-Time Technician Tracking

Source validated: `docs/planning/prds/real-time-technician-tracking.md` (working copy only). No custom rules found (`docs/planning/validation-rules.md` does not exist); task defaults used (pass 80, warn 60, fail below 60). Command threshold for PO questions: 70.

## Scores

| Dimension | Weight | Score |
|-----------|--------|-------|
| Problem Statement | 25% | 62 |
| User Definition | 20% | 30 |
| Acceptance Criteria | 30% | 8 |
| Security Considerations | 25% | 0 |
| **Overall Completeness** | 100% | **24%** |

Weights are chosen by this validator (the task file defines none): acceptance criteria and security weigh most because they gate implementability. Calculation: 62x0.25 + 30x0.20 + 8x0.30 + 0x0.25 = 15.5 + 6.0 + 2.4 + 0 = 23.9, rounded to 24.

Result: 24 is below the threshold of 70 (and below the fail line of 60), so the status is `needs-revision`.

## Rubric band interpretation

- 90-100: ready for implementation
- 80-89: minor gaps, can proceed with notes
- Below 80: significant gaps, needs clarification (0-59 is "major rewrite needed")

This PRD falls in the 0-59 band: major rewrite needed. It is a concept outline (problem, five feature names, three user stories) rather than a specification.

## Findings

### Completeness

| Section | Status | Evidence |
|---------|--------|----------|
| Problem statement | Present, unquantified | "dispatchers have no visibility into technician locations"; bullets "Inaccurate ETAs", "Suboptimal routing" have no numbers (current ETA error, dispatch time, volume). |
| User personas | Missing | Only three one-line stories. No personas, goals or pain points. The technician, whose location is tracked, is not mentioned anywhere. |
| Functional requirements | Partial | Five features listed, none with an ID, priority or detail. |
| Acceptance criteria | Missing | No criteria for any feature or story. |
| Non-functional requirements | Missing | No performance, scalability, availability, retention or privacy targets. |
| Security | Missing | No authentication/authorization, data protection, input validation or compliance (GDPR etc.). |
| Out of scope | Missing | No boundaries (e.g., whether customers see a live map, whether routing optimization is included). |
| Constraints | Missing | Flagged at intake. |
| Metadata | Missing | `author: unknown`, `version: unknown`, `date: unknown`. |

Specific gaps:
- Problem: no quantified impact; target audience only implied.
- "Route History — Track daily routes for optimization and compliance": "compliance" is not defined (which regulation or policy).
- Story 2 ("As a customer, I want to know when the technician will arrive") and story 3 ("As a manager, I want to review route efficiency") lack the "so that" benefit, and no feature fully covers "route efficiency" (no report, metric or view is described).
- Feature 3 (Proximity Dispatch) has no corresponding user story.

### Clarity

Ambiguous or untestable statements:
- "real-time" (title, Proposed Solution): no update interval or maximum staleness.
- "all active technicians": "active" is undefined (on shift, en route, with an open request?).
- "interactive map": no interaction behavior, map provider, or device targets.
- "Automatic ETA based on technician location and traffic": no accuracy target, no traffic data source, no recalculation frequency.
- "nearest available technician": "nearest" (straight-line vs. travel time) and "available" (status, skills, workload) are undefined.
- "Send ETA updates to customers via SMS/email": no trigger, frequency, or channel choice rule.
- "Reduce average dispatch time by 30%": no baseline, no definition of "dispatch time" (request created to assignment? to arrival?), no measurement window.
- "Improve customer satisfaction scores": no metric, baseline or target.
- "Target: Q2 2026": the validation date is 2026-12-18, so this date has already passed. It is either stale or a mistake. This is also unconnected to any scope or resourcing statement.

Contradiction/tension:
- Problem says dispatchers "rely on phone calls and manual status updates", but the solution never says whether manual status updates are retired or kept alongside GPS, nor how they reconcile if they disagree.

### Implementability

- Technical Approach is two sentences: "Use GPS data from mobile devices. Store location data and display on map." It names no mobile client, collection method, transport (polling, WebSocket, SSE), storage, map provider, traffic/ETA provider, or SMS/email provider.
- Integration points are unnamed: "integrates with the dispatch workflow" does not say which existing screens or APIs are touched. (Observation from project docs, not a requirement: CLAUDE.md states the app is a Next.js web app with data from `src/data/seed.json` and no database in use, so a mobile location source and persistent location store are not available today and need an explicit decision.)
- Data model implications are not considered: location sample shape, sampling frequency, volume, retention for "Route History", link to technician and service request entities.
- Missing non-functional requirements:
  - Performance: update latency, map refresh rate, number of concurrent technicians.
  - Privacy and consent: technician consent, tracking only during shifts, employee-monitoring rules, customer visibility of technician location.
  - Data retention and deletion for location history.
  - Offline/edge cases: lost GPS signal, no connectivity, low battery, app killed in background, stale or inaccurate fixes, technician with tracking disabled.
  - Cost and quota for map, traffic and SMS/email providers.
  - Notification compliance: customer opt-in/opt-out, contact data handling.
  - Availability and failure behavior of the ETA provider.
- Security: no access control (who may see locations and route history: dispatchers, managers, customers), no transport/storage protection, no input validation of location payloads (project convention is zod validation on every API route), no compliance statement.
- Success metrics cannot be verified without instrumentation requirements and baselines.

## Recommended Actions (ordered by impact)

1. Add acceptance criteria (testable, with numbers) for each of the five features and three stories.
2. Add a Security and Privacy section: access roles, technician consent, location data protection, retention and deletion, applicable regulations (GDPR or other), input validation.
3. Define personas with goals and pain points for dispatcher, customer, manager, and the technician being tracked.
4. Expand the Technical Approach: location source/client, transport, storage, map/traffic/notification providers, integration points with existing dispatch workflow, data model.
5. Define non-functional requirements: update frequency and latency, scale, availability, offline/GPS-loss behavior, retention.
6. Quantify the problem and success metrics: baselines, definition of "dispatch time", satisfaction metric and target.
7. Fix the timeline ("Q2 2026" is past) and add scope boundaries (out of scope, constraints, phasing).
8. Fill metadata (author, version, date) and give requirements unique IDs and priorities.
9. Clarify ambiguous terms: "real-time", "active", "nearest available", "compliance".

## Questions for Product Owner

Ordered by impact on implementability.

1. What are the acceptance criteria for each of the five features (Live Map, ETA, Proximity Dispatch, Customer Notifications, Route History)? For example, what ETA accuracy is acceptable, and how stale may a map location be?
2. How often must a technician's location update and be shown ("real-time"): what is the maximum delay between a technician moving and the dispatcher seeing it?
3. What is the location source: which mobile app or client will send GPS data, given that none is described, and who builds it?
4. Who may view live locations and route history (dispatcher, manager, customer, technician), and how is access controlled and authenticated?
5. Is technician consent required for tracking, and are there limits (only during shifts, no tracking off-duty)? Which jurisdictions and regulations apply (GDPR, local labor/employee-monitoring law)?
6. How long is location data and route history retained, and how is it deleted or anonymized? What does "compliance" in "Route History ... for optimization and compliance" refer to?
7. Will customers see the technician's live location, or only an ETA? What customer data (phone, email) is used for SMS/email, and what are the opt-in/opt-out rules?
8. When should customer ETA notifications be sent (on assignment, on departure, when ETA changes by X minutes), and which channel is used when both are available?
9. How should the system behave when GPS is lost, the device is offline, the app is in the background, or a location fix is inaccurate? Which last-known location is shown and for how long?
10. What defines an "active" technician and an "available" technician, and does "nearest" mean straight-line distance or travel time, and does it consider skills and workload?
11. Which map, traffic/ETA and SMS/email providers are to be used, and are there budget or quota limits?
12. Which existing parts of the dispatch workflow must this integrate with, and do GPS-based statuses replace or coexist with manual status updates?
13. What is the baseline for "average dispatch time" today, how is it defined (start and end events), and how will the 30% reduction be measured?
14. Which customer satisfaction metric (CSAT, NPS) and target apply to "Improve customer satisfaction scores", and what is the baseline?
15. What scale must be supported (number of technicians, concurrent users, location samples per day)?
16. What is the manager's "route efficiency" view: which metrics (distance, idle time, on-time arrival) and what output (report, dashboard)?
17. Is the timeline "Q2 2026" still valid, since that period has passed? What is the new target and are there phasing or MVP boundaries?
18. What is explicitly out of scope (for example route optimization, automatic dispatch, customer-facing live map, iOS/Android coverage)?
19. Who is the author/owner and what are the version and date of this PRD?
