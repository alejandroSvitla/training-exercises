---
title: "Service Status Notifications"
slug: service-status-notifications
source: knowledge/prd/service-status-notifications.md
sourceType: local-file
initiative: INI-LOCAL-service-status-notifications
linear: skipped (stored locally only, training)
author: "{PO name}"
version: draft
date: 2026-12-19
importedAt: "2026-12-19T10:55:00-03:00"
status: validated
validationReport: docs/planning/prds/service-status-notifications-validation.md
validationScore: 77
intakeNotes:
  - "PO-side PRD produced in Session 9 with the prompt chain; imported to calibrate Prompt 9 self-score (~82) against /PRDValidate."
---

# PRD: Service Status Notifications

## Problem Statement

**Problem.** Customers who submit a service request cannot find out its current status or next step without calling the office. Dispatchers answer these calls while assigning work, so each call interrupts dispatch and the customer still has no update between calls. "I never know what's happening with my request" is a top-3 customer complaint.

**Quantified impact.**

| Metric | Current value | Source | Blocking? |
|---|---|---|---|
| Status calls to dispatch per day | Evidence needed | Phone log or dispatcher tally for 2 weeks | Yes: sets the success target |
| Average minutes per status call | Evidence needed | Dispatcher sample of 20 calls | No |
| Share of service requests with a customer email on file | Evidence needed | Customer records (today a request stores only `reportedBy` as a name) | Yes: decides if email is viable |
| Share with a mobile number on file | Evidence needed | Customer records | No (SMS is phase 2) |
| Rank of the complaint | Top 3 | PM, customer feedback | No |

Gathering plan: week 1 call tally and contact-data audit; week 2 confirm targets with the PM.

**Target audience.** Residential customers (including older homeowners), commercial contacts (facility managers, building owners), and dispatchers who currently answer status calls.

**What good looks like.**
- Customers learn about the four key status changes without calling.
- Status calls to dispatch drop by a target set after the baseline is measured (proposal: -40% within 8 weeks of launch).
- Customers who prefer the phone can still call; nothing removes the phone path.

**Out of scope (this PRD).** SMS and mobile push (phase 2, after legal review and contact-data audit); live technician location or map (see `real-time-technician-tracking`); two-way messaging or replies; marketing or promotional content of any kind; a customer mobile app.

**Delivery constraint.** No new SaaS subscriptions; email must go through existing infrastructure (company SMTP relay or the existing email provider). Team of 3 developers (1 senior, 1 mid, 1 junior).

## User Definition

**Primary user: residential customer (homeowner).** Submits a request by phone or via the office; checks email on a phone or computer; some are older and not comfortable with apps.
- Jobs to be done: know the request was received; know when someone will come; know when the work is done.
- Pain points: no visibility between calls; has to call during work hours to ask (PM feedback, top-3 complaint).
- Accessibility: plain language, no login required to read status, readable at 200% zoom, works with screen readers; phone path remains.

**Primary user: commercial contact (facility manager).** Manages several buildings and requests; forwards status to owners and tenants.
- Jobs to be done: see status of all open requests for their site; keep the building owner informed.
- Pain points: relays updates manually; one contact per request today (brief: wants multiple recipients).

**Secondary user: dispatcher.** Updates request status in the dashboard; today answers status calls.
- Jobs to be done: keep status accurate; spend fewer minutes on status calls.
- Pain points: interrupted while assigning emergency work.

**Secondary user: building owner (commercial).** Receives updates as an additional recipient; does not manage requests.

**Explicit non-users.** Technicians (they do not receive customer notifications in this PRD); internal staff other than dispatchers; prospects or leads (no marketing); third parties not added as recipients by the customer.

## Acceptance Criteria

All times measured from the status change being saved in the dashboard.

**Happy path**
1. GIVEN a new service request with a verified customer email, WHEN it is created, THEN a "Request received" email with the request ID and a status link is sent within 2 minutes.
2. GIVEN a request whose status changes to `assigned`, WHEN the dispatcher saves the change, THEN each opted-in recipient receives an email within 2 minutes stating the assigned day and time window.
3. GIVEN a request whose status changes to `in-progress`, WHEN saved, THEN recipients receive a "Technician on site / work started" email within 2 minutes.
4. GIVEN a request whose status changes to `completed`, WHEN saved, THEN recipients receive a "Work completed" email within 2 minutes with a summary line and the office phone number.
5. GIVEN a recipient opens the status link, WHEN the page loads, THEN it shows the current status, last update time and next step, without login, in under 2 seconds on a 4G connection.
6. GIVEN a commercial request with up to 5 recipients, WHEN any notifying status change occurs, THEN each recipient receives their own email (no recipient sees other recipients' addresses).

**Edge cases**
7. GIVEN a status that changes twice within 5 minutes, WHEN the second change is saved, THEN only one email with the latest status is sent for that window.
8. GIVEN a status changed back (e.g., `assigned` to `open`), WHEN saved, THEN recipients receive one "Schedule changed, we will confirm a new time" email.
9. GIVEN a request with no email on file, WHEN a status changes, THEN no email is sent and the dashboard shows "No notification contact" on that request.
10. GIVEN a 6th recipient is added, WHEN saved, THEN the dashboard rejects it with "Maximum 5 recipients".

**Error states**
11. GIVEN the email service is unreachable, WHEN a notification is due, THEN it is retried 3 times over 30 minutes and, if still failing, the request shows "Notification failed" to dispatchers.
12. GIVEN an email address bounces, WHEN the bounce is received, THEN that recipient is marked invalid and dispatch sees it on the request within 15 minutes.

**Permissions**
13. GIVEN a recipient clicks "Unsubscribe" in any email, WHEN confirmed, THEN no further emails go to that address for that customer, effective immediately.
14. GIVEN a status link, WHEN opened by anyone, THEN it shows only status, time window, last update and the office phone; it never shows the description, address, technician name or other customers' data.
15. GIVEN a dispatcher, WHEN editing recipients, THEN only users with the dispatcher role can add or remove recipients.

**Performance**
16. GIVEN 500 status changes in one hour, WHEN processed, THEN 95% of emails are sent within 2 minutes and none later than 10 minutes.

**Explicitly NOT Required**
- SMS, push or voice notifications.
- Notifications for priority or description changes (status only).
- Customer-side preference centre beyond unsubscribe.
- Live ETA or technician location.
- Translations (English only in v1; Open Question 6).

## Security Considerations

| Category | Requirement |
|---|---|
| Authentication | Status page needs no login; access is by an unguessable link token (128-bit random), not by request ID. Dashboard recipient management requires the existing staff login. |
| Authorization | Only dispatchers can add, edit or remove recipients. A link token grants read access to one request's status only. |
| Data sensitivity | Customer names and email addresses are personal data (PII). Status page shows no PII, address, description or technician name. |
| Data handling | Emails and tokens stored server-side only; tokens expire 30 days after completion; recipients and delivery logs retained 12 months (Evidence needed: confirm with legal). No PII in logs beyond the request ID. Email content contains no promotional material. |
| Input validation | Recipient emails validated with zod (format, max 5 per request, max 254 chars); status values limited to the existing enum; all API routes return the `{ success, data }` / `{ success: false, error }` envelope. |
| Audit trail | Every recipient change and every notification sent or failed is recorded with timestamp, request ID and actor (dispatcher or system). |
| Threat model (top 3) | 1. **Enumeration**: attacker guesses links to read status → random tokens, no sequential IDs, rate limit 30 requests/min per IP. 2. **Wrong recipient**: dispatcher typo sends a customer's status to a stranger → confirmation email to new recipients before they receive updates; status emails carry no PII beyond first name. 3. **Spoofing/phishing**: fake "status" emails imitate us → SPF/DKIM/DMARC on the sending domain, emails never ask for payment or credentials. |
| Incident response | A wrong-recipient or data exposure report goes to the engineering lead the same day; tokens for the affected request are revoked; the customer is informed; logged in the incident log. |

**Regulatory regimes.** Email: CAN-SPAM-style unsubscribe and sender identification for transactional mail (Evidence needed: legal confirmation for our region). SMS (phase 2 only): express consent, STOP handling and carrier registration are required before any texts are sent.

## Out of Scope

- SMS, push notifications, voice/IVR (phase 2 candidates).
- Customer accounts or login.
- Live technician tracking and ETA (separate PRD: real-time-technician-tracking).
- Marketing or promotional messages.
- Changes to how technicians update status in the field.

## Open Questions

1. How many status calls per day does dispatch handle today, and how long are they? (blocking: sets the success target)
2. What share of customers has an email on file, and where is it stored? (blocking: decides if email-first is viable)
3. Which existing email infrastructure can we use without a new subscription, and what are its sending limits?
4. Who confirms the proposed thresholds (2-minute send, 5-minute de-duplication, 30-minute retry, 5 recipients) and the time-window wording with operations?
5. Legal: retention period for delivery logs; email requirements for our operating region; SMS rules for phase 2.
6. Do we need Spanish (or other) translations for v1?
7. Are dispatcher status updates timely enough to trust as notification triggers? If not, which internal change comes first?

---

**Handoff note (Prompt 10):** Hi, the PRD for Service Status Notifications is ready for intake at `knowledge/prd/service-status-notifications.md`. It covers email notifications for four status changes plus a no-login status page; SMS/push are explicitly deferred. My self-validation (Prompt 9) scored about 82. The two blocking open questions are the baseline call volume and how many customers have an email on file. Could you run `/PRDIntake file="knowledge/prd/service-status-notifications.md"` and `/PRDValidate prd="service-status-notifications" checklist="all"` and share the score so I can compare it with mine?
