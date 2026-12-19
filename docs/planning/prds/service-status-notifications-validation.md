---
prd: service-status-notifications
checklist: all
validatedAt: 2026-12-19
threshold: 70
overallScore: 77
result: validated
---

# Validation Report: Service Status Notifications

Source validated: `docs/planning/prds/service-status-notifications.md` (status was `imported`). No custom rules found (`docs/planning/validation-rules.md` does not exist); task defaults used (pass 80, warn 60, fail below 60). Command threshold: 70. Scored independently; the handoff note's self-score was not used. Weights are the same as the earlier validation of `real-time-technician-tracking`, so scores are comparable.

## Scores

| Dimension | Weight | Score |
|-----------|--------|-------|
| Problem Statement | 25% | 72 |
| User Definition | 20% | 85 |
| Acceptance Criteria | 30% | 72 |
| Security Considerations | 25% | 80 |
| **Overall Completeness** | 100% | **77%** |

Calculation: 72x0.25 + 85x0.20 + 72x0.30 + 80x0.25 = 18.0 + 17.0 + 21.6 + 20.0 = 76.6, rounded to 77.

Result: 77 is at or above the threshold of 70, so the status is `validated`. It is below the 80 pass line, so it proceeds with conditions (see Recommended Actions).

## Rubric band interpretation

- 90-100: ready for implementation
- 80-89: minor gaps, can proceed with notes
- 60-79: significant gaps, needs clarification

This PRD falls in the 60-79 band. Structure and testability are strong, but two defects are blocking in practice: the acceptance criteria contradict the real status enum and each other on timing, and the quantified impact contains no actual numbers.

## Findings

### Completeness

| Section | Status | Evidence |
|---------|--------|----------|
| Problem statement | Present, unquantified | Clear problem and audience. Every row of the impact table is "Evidence needed" except "Top 3" complaint rank (sourced to PM, no data). |
| User personas | Present, good | Two primary, two secondary, explicit non-users, goals and pain points, accessibility needs. |
| Functional requirements | Partial | No separate requirements list or IDs. Behavior exists only as numbered acceptance criteria (1-16). No priorities. |
| Acceptance criteria | Present, good coverage | Given/When/Then for happy, edge, error, permission, performance, plus "Explicitly NOT Required". |
| Non-functional requirements | Partial | Throughput (500/hr, 95% in 2 min) and page load (2 s on 4G) given. Missing availability/uptime of the page, scalability beyond 500/hr, email accessibility. |
| Security | Present, strong | Table with auth, authz, data sensitivity, handling, validation, audit, top 3 threats, incident response. |
| Out of scope | Present | Explicit; duplicated in Problem Statement and Out of Scope (consistent). |
| Constraints | Present | No new SaaS, 3 developers. |
| Metadata | Placeholder | `author: "{PO name}"`, `version: draft`. |

### Clarity

Vague or unmeasurable terms:
- "Evidence needed" in all baseline rows: the success target "-40% within 8 weeks" is a proposal with no baseline, so it is not yet testable.
- "verified customer email" (AC1): no definition of verification or who verifies.
- "opted-in recipient" (AC2-4): no opt-in mechanism is defined anywhere (is consent captured at request creation, or does the confirmation email in the threat model count?).
- "next step" (AC5) and "summary line" (AC4): content undefined and not tied to a data field. "next step" is also at odds with AC14, which lists only status, time window, last update and office phone.
- "time window" (AC2, AC14): no source field or format.
- "top-3 customer complaint": not backed by data in the PRD.
- "unguessable", "CAN-SPAM-style", "our region": region and legal basis unstated.

Contradictions and tensions:
- Status names: the PRD uses `assigned`, `in-progress`, `completed`, and says "status values limited to the existing enum". The actual enum in `src/types/index.ts` is `open | in_progress | resolved | closed`. There is no `assigned` status (assignment is `assigned_technician_id`) and no `completed`. Criteria 2-4 and 8 cannot be implemented as written.
- De-duplication vs send SLA: AC7 sends one email per 5-minute window, while AC2-4 and AC16 promise sending within 2 minutes of the save. Either the first email is held (breaking the 2-minute SLA) or it is sent immediately and the second suppressed (contradicting "latest status").
- AC4 lists a status email for `completed`, but nothing says what happens for `closed`, `resolved` vs `completed`, or cancellations.
- AC8 ("changed back") sends "Schedule changed" for any backward move, while the "four key status changes" in Problem Statement lists only the four above. It is not stated that this is a fifth notification type, nor whether `open` to `in_progress` back-steps are covered.
- AC13 unsubscribe is "effective immediately" for "that customer", while the unsubscribed address may be a commercial recipient on several requests. Scope (address, request, customer) is ambiguous.
- Threat model adds a confirmation email to new recipients before they receive updates. This is a fifth email type and a second consent step that no acceptance criterion tests, and it conflicts with AC1, which sends to the creator immediately.
- Data handling retains logs 12 months and tokens expire 30 days after completion, but the "Request received" and completion emails carry a link; behavior after expiry (what the page shows) is undefined.
- Success criterion "-40%" appears in "What good looks like" but nowhere in acceptance criteria or instrumentation.

### Implementability

Checked against the codebase:
- Contact data claim is wrong: the PRD says "today a request stores only `reportedBy` as a name". The `ServiceRequest` type has `requester_name` and `requester_email` (no `reportedBy` in the type). The email-viability question is therefore partly answerable now (field exists; its fill rate in `seed.json`/data is not known). There is no phone field on requests, only on technicians.
- No recipients model: the PRD requires up to 5 recipients per request, a recipient table with opt-in, validity (bounce) and unsubscribe state, tokens, delivery log, and audit trail. None exists. Per CLAUDE.md the app has no database (data in `src/data/seed.json`; `better-sqlite3` unused). Persistence for all of this needs an explicit decision.
- Background work: retries over 30 minutes, 5-minute de-duplication, bounce handling (needs inbound webhook or mailbox), and a 500/hour queue need a queue/scheduler. A Next.js 14 request-scoped runtime does not provide one. The PRD names none.
- No email infrastructure in the repo (no mailer dependency, no SMTP config). "Existing infrastructure" is asserted but not identified (Open Question 3).
- Dispatcher dashboard status change: the notification trigger point (save in the dashboard) and its existing API (`/api/service-requests`) are not identified as integration points; no mention of whether status updates through other paths (technician field updates, AI triage) also trigger email.
- Unauthenticated status page needs a public route that bypasses the existing staff login; no mention of how this coexists with the existing app layout/navigation.
- Staff login: Security says recipient management "requires the existing staff login", and AC15 requires a "dispatcher role". CLAUDE.md and the types show no auth or roles in the app today. Role model is assumed, not established.
- Rate limit 30 requests/min per IP has no implementation mechanism named (no middleware/store).
- Zod and the `{ success, data }` envelope match team conventions (good).

Missing NFRs: availability of the status page and sender; email accessibility and plain-text fallback; sending-limit capacity of the relay; time zone handling for "time window"; idempotency (no duplicate emails on retry); behavior for emergency priority requests.

### Tech Lead pushback expected
1. The status enum mismatch makes criteria 2, 3, 4 and 8 unbuildable as written.
2. Persistence plus queue plus bounce handling with "no database" and "no new subscriptions" is the real scope; a 3-person team estimate depends on it.
3. AC7 versus the 2-minute SLA must be resolved before design.
4. Role/auth assumptions (dispatcher role) do not exist in the codebase.
5. Success metric has no baseline, so the feature cannot be declared done.

## Recommended Actions (ordered by impact)

1. Align status vocabulary with the real enum (`open`, `in_progress`, `resolved`, `closed`) and define which transitions notify; add how "assigned" is derived (`assigned_technician_id` set) and where the "day and time window" comes from.
2. Resolve AC7 versus the 2-minute SLA: define the exact de-duplication rule and which email is sent when.
3. Correct the contact-data claim (`requester_email` exists) and measure its fill rate to close the blocking Open Question 2.
4. Obtain the call-volume baseline and replace "-40%" proposal with a confirmed target and measurement method.
5. Add a requirements list with IDs and priorities, and trace each acceptance criterion to one.
6. Define the opt-in model (when consent is captured, how "opted-in" and "verified" are determined), the confirmation email, and unsubscribe scope; add acceptance criteria for the confirmation email.
7. Decide persistence and background processing (recipients, tokens, delivery log, retries, bounces) given no database; state integration points and the dispatcher role/auth source.
8. Complete NFRs: availability, email accessibility, time zones, idempotency, emergency-priority handling, expired-token page.
9. Get legal confirmation for retention, regional email rules and GDPR/other privacy applicability; fill author and metadata.

## Questions for Product Owner

Ordered by impact on implementability.

1. The PRD uses statuses `assigned`, `in-progress` and `completed`, but the app's enum is `open | in_progress | resolved | closed`. Which actual transitions trigger each of the four emails (for example, is `resolved` the "Work completed" email, and is "assigned" defined as a technician being set)?
2. AC7 sends one email per 5-minute window while AC2-4 promise sending within 2 minutes. Is the first change emailed immediately and later changes suppressed, or is sending held for up to 5 minutes?
3. Where does "assigned day and time window" come from (which field, who enters it, what format and time zone), given the current request has no such field?
4. How many status calls per day does dispatch handle and how long is each (baseline for the -40% target), and who confirms the target?
5. The PRD says requests store only a name, but `requester_email` exists. What share of requests has a non-empty, valid email, and does it need an additional recipient list for commercial contacts?
6. What does "opted-in" mean and when is consent captured? How does it relate to the confirmation email sent to new recipients, and does the request creator also receive a confirmation?
7. What does "verified customer email" in AC1 mean, and who or what verifies it?
8. What is the scope of Unsubscribe (this address on this request, on all requests, or this customer)?
9. What email infrastructure (relay or provider) is available, what are its sending limits, and does it expose bounce events (needed for AC12)?
10. Where will recipients, tokens, delivery logs and audit entries be stored, given the app has no database today, and who owns that decision?
11. Does a dispatcher role exist today, and how does staff login work, since AC15 and the Security table depend on it?
12. What does the status page show for an expired or revoked token, and what are "next step" and "summary line" (fixed text per status, or free text from a dispatcher)?
13. What are the legal requirements for retention (12 months), regional transactional-email rules, and GDPR or other privacy regimes?
14. How should emergency-priority requests be handled (faster SLA, additional channel, or the same)?
15. Is the AC8 "Schedule changed" email a fifth notification type, and should it be added to the "four key status changes"?
16. Who is the author/owner of the PRD, and what is the version (currently `{PO name}` and `draft`)?
