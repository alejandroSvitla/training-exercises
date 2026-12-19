---
session: 9
date: 2026-12-19
brief: exercises/session-9/feature-request-brief.md (Service Status Notifications)
output_prd: knowledge/prd/service-status-notifications.md
note: >
  The course prompt files (Prompt 01-10) are downloads and were not available locally.
  Each step below follows the prompt's documented variables and outputs from the Session 9
  chapter. Run in Claude Code (Opus) instead of Claude desktop/ChatGPT. No stakeholder
  answers were available, so gaps are marked "Evidence needed" and listed as open questions.
---

# Session 9 — Prompt chain on "Service Status Notifications"

## Exercise 1 — Poll: "Build a search bar on the dispatch dashboard"

**Answer: (B)** Ask what problem the search bar solves and what evidence exists.

- (A) starts writing acceptance criteria for a solution nobody has justified.
- (C) asks for an estimate before scope exists; it shows estimates were never part of prioritization.
- The title is already a solution. The PRD should start from the problem ("dispatchers cannot find X fast enough, evidence: …"), with search as one candidate among others (filters, saved views, better default sort).

---

## Exercise 2 — Prompt 1: Frame the Problem Space

**Variables**
- `INITIAL_IDEA`: "Customers keep asking about getting notifications when their service request status changes. Can we look into this? Maybe email or push notifications or something?"
- `STAKEHOLDER_CONTEXT`: PM via Slack, forwarding customer feedback. Top-3 complaint "I never know what's happening with my request". Customers call the office for status, tying up dispatch. Competitors offer at least email. Some customers are older homeowners, not tech-savvy. Commercial customers want several recipients (facility manager + building owner). No notification infrastructure today. Constraints: no new SaaS subscriptions, timeline "soon", 3 devs (senior, mid, junior), Next.js/TypeScript/Tailwind.

**Output**

**Verdict: solution-first.** "Email or push notifications or something" names delivery channels, not the problem. The channel is a solution detail.

**1. Actual problem.** Customers have no way to know the current state of their service request (received, scheduled, technician assigned, on the way, done), so they call the office, which interrupts dispatchers and still leaves the customer uncertain between calls.

**2. Who experiences it and how often**
| Who | Pain | Frequency |
|---|---|---|
| Residential customer (homeowner) | Waits without knowing if or when someone is coming | Evidence needed: calls per request |
| Commercial customer (facility manager, building owner) | Has to relay status to others manually | Evidence needed |
| Dispatcher | Interrupted by status calls while assigning work | Evidence needed: status calls per day and minutes per call |

**3. Evidence held vs missing**
- Held: complaint ranking (top 3), the call behaviour (qualitative), competitor parity (email), customer mix.
- Missing: number of status calls per day; share of all inbound calls that are status checks; which status moments customers care about; whether customers have email or mobile numbers on file (requests today only store `reportedBy` as a name); opt-in preferences; any data on older-customer channel preference in our base.

**4. Alternative framings**
1. **Visibility problem:** "customers cannot see status" → a self-service status page (link or lookup by request ID) may solve it without push at all.
2. **Interruption problem:** "dispatchers lose time to status calls" → success is measured in fewer calls, and an IVR/recorded status or a status page could be enough.
3. **Expectation problem:** "customers do not know what will happen next or when" → one message at the right moment ("technician on the way, arriving ~14:30") may matter more than every status change.

**5. Questions for the requester (PM)**
1. How many status calls does dispatch get per day, and how long does each take?
2. Which moments do customers ask about most: confirmation, scheduled time, technician on the way, completion?
3. Do we hold customer email addresses and mobile numbers today? Where?
4. For commercial accounts, who decides the recipient list and who maintains it?
5. Is "push" meant as mobile app push? We have no customer app.
6. What does "soon" mean: this quarter, a date tied to a contract?
7. Is a status page (no push) acceptable as a first step?
8. Who owns customer communication wording and legal review of messages?

**Refined problem (one sentence, no channel named):** Customers of field service requests cannot find out the current status and next step of their request without calling dispatch, which delays their planning and consumes dispatcher time.

### Pressure test (conversational move, "kill it in a review meeting")
- **CFO skeptic:** "No new SaaS" still leaves email/SMS sending costs (SMTP relay, SMS per-message fees and carrier registration). Who pays per message?
- **Legal skeptic:** SMS needs consent and STOP handling; carriers require brand/campaign registration in the US. Email needs an unsubscribe path. Mixing a promo in a status message turns it into marketing.
- **Demand skeptic:** The signal is "customers keep asking", forwarded by the PM. Is it 5 customers or 500? Are the callers the same people who would read an email?
- **Ops skeptic:** Statuses today are updated manually (`open`, `assigned`, `in-progress`, `completed`). If dispatchers update late, notifications broadcast wrong information and generate more calls.
- **Competitive skeptic:** "Competitors offer email" is parity, not differentiation. Fine, but then the bar is "good enough email", not a notification platform.

### Alternatives and the case for not building
1. **Status page** (shareable link per request, no push): cheapest, no consent issues, helps everyone with a browser.
2. **Email on 3 key events** (received, technician assigned with window, completed): parity with competitors, low cost.
3. **Multi-channel with preferences** (email + SMS, per-recipient preferences, multiple contacts): highest value for commercial customers, highest cost and compliance work.
- **Case against building now:** if most status calls are really "when will they arrive?", the root cause is that scheduled windows are not communicated at booking. A better confirmation at booking (window + reference number) plus a phone status line might remove most calls with almost no engineering.

---

## Exercise 3 — Prompt 2: Layered Research Query

**Variables**
- `PROBLEM_AREA`: Customers of field service requests cannot find out the current status and next step of their request without calling dispatch.
- `TARGET_USER_ROLE`: Dispatcher at a small HVAC/plumbing/facilities service company (and the residential or commercial customer they serve).

**Layer 1 — What is happening today**
1. Status calls are described as a frequent interruption to dispatchers; the cost is attention, since a status call arrives mid-decision. Source: vendor article (MangoApps).
2. Vendors claim most inbound calls in service businesses ask for status, a quote or an invoice. Source: vendor assertion (MangoApps). No independent data.
3. Dispatcher is described as one of the most demanding roles in field service, between customer experience and field operations. Source: Salesforce blog.
- Contrarian finding: without technician-side status updates, dispatchers themselves call the field to learn status (Bitrix24). A customer notification is only as accurate as the internal status updates.
- Underexplored: no independent measurement of status-call volume or minutes lost.

**Layer 2 — Why it is hard**
4. SMS has legal and carrier requirements: express consent is recommended even for transactional texts, STOP must opt out, US carriers require brand/campaign registration (TCR); sources disagree on whether transactional texts strictly need consent. Sources: Infobip, SimpleTexting, Holland & Knight, ServiceTitan docs.
5. Mixing promotion into a status message reclassifies it as marketing and raises the consent standard. Source: SimpleTexting compliance guide.
6. Older and lower-income users still lean on the phone: a survey of patients aged 45-75 accepted portal 75%, email 74%, text 56%, phone 38%, but lower-income/less-educated respondents preferred phone. Source: JMIR Formative Research 2023 (n=133, healthcare context).
7. Among Americans 65+, cellphone, landline and email are roughly tied as most-used channels. Source: Gallup 2014 (old, usage not preference).
- Contrarian finding: for this audience, removing the phone path could make things worse; notifications should reduce calls, not replace the phone.
- Underexplored: preferences of commercial facility managers.

**Layer 3 — What is being tried**
8. FSM platforms (ServiceTitan, Salesforce Field Service, ServiceNow) ship appointment confirmations, "on the way" texts and arrival-time updates as standard. Sources: ServiceTitan help, Salesforce, ServiceNow docs.
9. Vendor survey: the most wanted message is an SMS "technician on the way" with arrival estimate; the most critical is an email confirmation when the appointment is set. Source: FieldPulse (vendor survey, method not shown).
10. Case study: a US cable operator that added SMS reminders and en-route tracking to email reminders averted 1.76% of truck rolls (~$3.6M/year). Source: CSG (vendor case study, self-reported).
11. Customer portals for following jobs are proposed to cut status calls. Sources: MangoApps, Salesforce.
- Contrarian finding: the strongest numbers come from reducing no-shows (missed visits), not from reducing calls.
- Underexplored: results for small companies (3-dev teams, no SaaS budget).

**Synthesis:** The problem is real and widely recognized, but nearly all evidence is vendor material. The common solution is a small set of event-based messages (confirmation, on the way, completion) plus a self-service view, with SMS adding compliance work. Our own call-volume data is the missing baseline.

---

## Exercise 3 — Prompt 3: Cite-and-Verify Synthesis

| # | Finding | Credibility | Single source? | Keep/Drop |
|---|---|---|---|---|
| 1 | Status calls interrupt dispatcher attention | LOW (vendor, opinion) | Yes | Drop (use as framing only) |
| 2 | Most inbound calls are status/quote/invoice | LOW (vendor assertion) | Yes | **Drop** |
| 3 | Dispatcher role is highly demanding | MEDIUM (Salesforce, vendor but widely echoed) | Yes | Drop (not decision-relevant) |
| 4 | SMS needs consent, STOP opt-out, carrier registration | HIGH (multiple compliance sources + law firm) | No | **Keep** |
| 5 | Promo content in a status message = marketing | MEDIUM-HIGH (compliance guides) | No | **Keep** |
| 6 | Lower-income/older users prefer phone; email widely accepted | MEDIUM (peer-reviewed, small n, healthcare) | Yes | **Keep** (with caveat) |
| 7 | 65+ use cellphone, landline, email about equally | LOW-MEDIUM (Gallup, 2014) | Yes | Drop (outdated) |
| 8 | FSM platforms ship confirmation / on-the-way / arrival updates | HIGH (several vendor docs agree; factual product features) | No | **Keep** |
| 9 | Most-wanted message = "on the way" SMS with ETA | LOW-MEDIUM (vendor survey, method hidden) | Yes | Drop |
| 10 | SMS + en-route tracking averted 1.76% truck rolls | MEDIUM (named case study, self-reported) | Yes | **Keep** (as directional) |
| 11 | Portals reduce status calls | LOW (vendor claims) | No | Drop |

**Strongest five (carried into the PRD):** 4, 5, 6, 8, 10.
**Dropped (6):** 1, 2, 3, 7, 9, 11 — weak sourcing, outdated, or not decision-relevant.
**Evidence gaps:** our own status-call volume and duration; which moments customers ask about; contact data on file; commercial customers' recipient needs; legal position for SMS in our operating region.

---

## Exercise 4 — Prompt 9 on `knowledge/prd/real-time-technician-tracking.md`

Scored only the PRD body, without reading the training note at the bottom, from the validator's seat (harsher than the Tech Lead).

| Dimension | Score | Main issues |
|---|---|---|
| Problem Statement | 55 | Clear problem but no baseline numbers; "30%" target with no current dispatch time; solution ("map") mixed into the problem |
| User Definition | 30 | Three one-line stories; the technician being tracked is missing as a user; no non-users |
| Acceptance Criteria | 10 | None; features are prose; "real-time" undefined |
| Security Considerations | 0 | Section absent although location is PII |
| **Overall (weights 25/20/30/25)** | **≈ 23** | |

**Top three fixes:** (1) add a Security & Privacy section: consent, access roles, retention, PII handling; (2) GIVEN/WHEN/THEN criteria per feature with numbers (update interval, staleness, ETA accuracy); (3) define the tracked technician as a user with off-shift rules, plus explicit non-users and out of scope.
**Question for the Tech Lead (dimensions under 70):** "Before I rewrite, which non-functional numbers do you need first: update frequency, scale, or latency?"
**Verdict:** NOT READY — major revision.

**Calibration against Session 7:** Tech Lead `/PRDValidate` = 24% (Problem 62, Users 30, AC 8, Security 0). Self-score ≈ 23. **Delta ≈ 1 point** (within the 5-point target). Note: the course expected 50-65 for this exercise; our validator rubric is stricter, so both sides landed lower.
**Gap list check (read after scoring):** Prompt 9 caught security/PII, acceptance criteria, performance, privacy/consent and edge cases. It did not name battery impact or a rollback plan explicitly (same miss as `/PRDValidate all` in Session 7).

---

## Prompts 5-8 — Drafting chain

Drafted against the Prompt 1-3 outputs, with `LEADERSHIP_CONSTRAINTS` = no new SaaS subscriptions, 3 devs (senior, mid, junior), "soon" (no date), Next.js stack. The four sections are in the final PRD: `knowledge/prd/service-status-notifications.md`.

## Prompt 9 — Self-validation of the new PRD (before handoff)

| Dimension | Score | Remaining issues |
|---|---|---|
| Problem Statement | 82 | Baseline numbers are "Evidence needed" (blocking items listed) |
| User Definition | 85 | Commercial recipient roles need confirmation |
| Acceptance Criteria | 80 | Time thresholds are proposals pending PO/ops confirmation |
| Security Considerations | 82 | Legal confirmation of SMS rules pending (SMS deferred to phase 2) |
| **Overall** | **≈ 82** | |

**Verdict:** READY FOR HANDOFF with open questions. Top fixes applied in the final version: banned words removed, every criterion has a number, out of scope made explicit.

## Prompt 10 — Final pre-handoff review

- Section order: Title, Problem Statement, User Definition, Acceptance Criteria, Security Considerations, Out of Scope, Open Questions ✅
- Frontmatter: title, author placeholder, date, feature_slug, status: draft ✅
- Filename: `knowledge/prd/service-status-notifications.md` ✅
- Handoff note: see the end of the PRD file.

## Sources (research)
- MangoApps — field service customer portal: https://www.mangoapps.com/articles/field-service-customer-portal-multi-site
- Salesforce — what is dispatch management: https://salesforce.com/blog/what-is-dispatch-management
- Bitrix24 — dispatch workflow: https://www.bitrix24.com/amp/articles/how-to-build-a-reliable-field-operations-dispatch-workflow-that-scales.html
- FieldPulse (vendor survey): https://www.fieldpulse.com/?p=7525
- CSG case study: https://www.csgi.com/customer-stories/how-a-major-cable-internet-operator-reduces-truck-rolls-with-real-time-appointment-management
- ServiceTitan — communicate with your customers: https://help.servicetitan.com/v1/docs/communicate-with-your-customers
- Infobip — TCPA compliance for SMS: https://cdn-web.infobip.com/uploads/markdown-exports/www.infobip.com/blog/tcpa-compliance-sms.md
- SimpleTexting — transactional vs promotional: https://simpletexting.com/in-depth-guide/sms-compliance-guide/transactional-vs-promotional-texts/
- Holland & Knight — beyond TCPA, CTIA principles: https://www.hklaw.com/en/insights/publications/2026/05/beyond-tcpa-compliance-why-ctia-messaging-principles
- JMIR Formative Research 2023 — older patients' communication preferences: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10248769/
- Gallup 2014 — communication methods: https://news.gallup.com/poll/179288/new-era-communication-americans.aspx

## Calibration (homework): Prompt 9 vs /PRDValidate

| Dimension | Self (Prompt 9) | Tech Lead (/PRDValidate) | Delta |
|---|---|---|---|
| Problem Statement | 82 | 72 | -10 |
| User Definition | 85 | 85 | 0 |
| Acceptance Criteria | 80 | 72 | -8 |
| Security Considerations | 82 | 80 | -2 |
| **Overall** | **≈ 82** | **77 (validated, 60-79 band)** | **-5** |

Report: `docs/planning/prds/service-status-notifications-validation.md`.

**Human review of the validator's findings ("AI recommends, humans decide"):**
- *Partly wrong:* it flagged the PRD's statuses (`assigned`, `in-progress`, `completed`) and the `reportedBy` claim as mismatches, based on `src/types/index.ts` (`open | in_progress | resolved | closed`, `requester_email`). That type is the known stale one: the real data (`src/data/seed.json`) and the app (`src/components/service-requests/types.ts`, API route) use exactly the PRD's statuses and only `reportedBy`. The PRD is right; the finding should be "type drift must be fixed first", not a PRD error.
- *Right and worth fixing in the PRD:* 5-minute de-duplication contradicts the 2-minute send promise; "opted-in" and "verified email" undefined; the new-recipient confirmation email has no criterion; unsubscribe scope ambiguous; no source for the "time window"; no storage/mailer/auth exists, so recipients, tokens and logs need a home; no requirement IDs.
- Lesson: my self-check was ~5 points too soft (at the edge of the 5-point target), mostly on internal consistency of the acceptance criteria and untestable baselines.
