---
prd: real-time-technician-tracking
team: "1 BE, 1 FE, 1 QA"
timeline: "2 weeks"
assessedAt: 2026-12-18
feasibility: LOW (RED)
recommendation: DEFER
totalPersonDays: 98
timelineFit: "NO (3.3x total capacity; BE-bound 5 to 6 two-week sprints for the full PRD)"
comparesWith: real-time-technician-tracking-feasibility.md
---

# Feasibility Report (Alt composition): real-time-technician-tracking

> **BANNER: Exercise 4B comparison run.** The enrichment ran on a `needs-revision` PRD (validation 24%, implementability 15%) by user override (training). No acceptance criteria, security section, NFRs, location source or named providers exist. Open PO questions were NOT answered. "ASSUMPTION (needs PO sign-off)" items from the enrichment are carried as conditions, not facts. All numbers are provisional, confidence LOW.

**The work estimate is reused unchanged from the 4A report (2 BE, 1 FE): 98 person-days. Only the team composition changed.** Same T-shirt mapping (S=3, M=8, L=20, XL=40, midpoints for ranges), same overhead rules (review 10%, deploy 5%, QA 25% of build). Nothing was re-estimated.

Team: 1 BE, 1 FE, 1 QA (supplied by caller)
Roster: `knowledge/team/team-roster.md` does not exist (only `team-roster.md.template` and `README.md`), same as the 4A run. No team data fabricated; velocity 1.0 for all, no `velocityFactor` weighting, no out-of-area multipliers.
Timeline: 2 weeks (10 working days)

## Technical Feasibility: LOW (RED) for the full PRD in 2 weeks

Thresholds from `.claude/tasks/technical-feasibility.md`: LOW = significant blockers, high risks, insufficient capacity. The rating is unchanged from 4A:
- Stack can eventually host it (Next.js 14, zod, envelope and cache patterns reusable), so not REJECT.
- 7 HIGH risks (H1 to H7 in the enrichment) remain; six are decisions or prerequisites no engineer on this team can close (location source, storage/hosting, privacy/legal, auth, providers, coordinates). Changing the team does not touch them.
- Capacity is about 30% of need (30 of 98 person-days), and the BE role is now more overloaded than in 4A.

## Work to be done (identical to 4A)

| Item | Person-days |
|------|-------------|
| Backend | 30 |
| Frontend | 14 |
| Mobile/client (PWA) | 15 |
| DevOps | 15 |
| QA/Testing | 15 |
| Code review overhead | 6 |
| Deploy/release overhead | 3 |
| **Total** | **98** (optimistic about 65, pessimistic 150+) |

## Capacity model: 1 BE, 1 FE, 1 QA over 10 working days

Available: 3 people x 10 days = 30 person-days (100% allocation, before meetings or leave). Per role: BE 10, FE 10, QA 10.

Ownership of each work line with this team (allocation rules are this report's assumption, applied the same way to the 4A team for the comparison):

| Work line | Days | Natural owner | Status |
|-----------|------|---------------|--------|
| Backend | 30 | BE | owned |
| Frontend | 14 | FE | owned |
| QA/Testing | 15 | QA | **owned now** (no owner in 4A; fell on BE/FE) |
| Code review | 6 | BE and FE cross-review, 3 each | owned, but only one reviewer per stack |
| Deploy/release coordination | 3 | BE (no DevOps) | absorbed |
| Mobile/client (PWA) | 15 | nobody; defaults to FE | **no owner** |
| DevOps | 15 | nobody; defaults to BE | **no owner** |

Role load if unowned work is absorbed by the nearest role:

| Role | Own work | Absorbed | Total need | Capacity per sprint | Need / capacity | Sprints (role-bound) |
|------|----------|----------|------------|---------------------|-----------------|----------------------|
| BE | 30 + 3 review + 3 deploy = 36 | DevOps 15 | **51** | 10 | 5.1x | **6** (5.1 rounded up) |
| FE | 14 + 3 review = 17 | PWA client 15 | **32** | 10 | 3.2x | 4 |
| QA | 15 | none | 15 | 10 | 1.5x | 2 |
| Total | 68 | 30 | 98 | 30 | 3.3x | 4 (total-based only) |

### Which role is the bottleneck

**BE is the bottleneck, clearly.** With one BE, the BE role carries 36 days of its own work (30 build + review + release) before any DevOps. That alone is 3.6 sprints, so the full PRD cannot finish in fewer than 4 sprints even if DevOps is handed to someone else. With DevOps absorbed (no DevOps role exists), BE need is 51 days, 5.1 sprints. FE is second (3.2 sprints, driven by the unowned PWA client). QA finishes in 2 sprints and is under-used afterwards.

Two ways to read the sprint count:
- Total-based (98 / 30): 3.3, about 4 sprints. This is misleading here because QA has about 25 spare days across 4 sprints that BE and FE cannot use.
- Bottleneck-based (what we use): BE-bound **5 to 6 sprints**, 6 if roles stay in their lanes. Best case 5 if FE absorbs BE overflow with perfect balancing (non-QA load 83 / 20 per sprint = 4.15, rounded to 5), which assumes an FE who can do backend and infra work; no evidence of that exists (no roster).

| Scenario | BE need | FE need | Sprints (bottleneck) |
|----------|---------|---------|----------------------|
| As-is: DevOps lands on BE, PWA on FE | 51 | 32 | **6** (5 to 6) |
| DevOps provided externally, PWA on FE | 36 | 32 | 4 (BE 3.6, FE 3.2) |
| DevOps and PWA both provided externally | 36 | 17 | 4 (BE-bound; 2 FE-sprints idle) |

Adds as in 4A: ramp-up on map library, DB and hosting, plus 1 to 2 sprints of lead time for PRD revision, legal and spikes before sprint 1, so calendar time is about 7 to 8 sprints as-is. Excludes native mobile and legal review.

## What QA presence changes

- **Test framework owner.** Nothing exists (`package.json:5-10`, risk M7). QA installs Vitest/Jest, React Testing Library and MSW (per CLAUDE.md) in about 1 to 2 days instead of BE/FE losing that time.
- **Quality of the slice.** Location pipeline cases (ordering, duplicates, stale fixes, GPS jitter, zod rejection with the `{ success, data }` envelope) get dedicated attention; keyboard and list-fallback accessibility checks (L4) get an owner.
- **Risk reduction.** M7 moves from unowned to owned. A11y (L4), ingestion edge cases (M6) and envelope/zod conventions (CLA-5) become verifiable. This does not reduce any HIGH risk (H1 to H7); those are decisions, not test problems.
- **What it costs.** QA is 1 of 3 people (33% of capacity) for 15 of 98 days (15% of need). QA is under-used (about 25 spare days over 4 sprints) and it is gated on BE/FE output early in each sprint. The BE seat that QA replaces (compared with 4A) halves backend capacity.
- **Cross-review weakens.** One BE means nobody reviews backend code with backend context (FE reviews BE and the reverse), which matters for auth and privacy-sensitive endpoints (H3, H4).

## What still has no owner

- **DevOps (15 days):** database, hosting for long-lived connections or polling, HTTPS (required for browser geolocation), secrets, scheduled retention jobs, feature flags. Lands on the single BE and is the main reason BE is 5.1x overloaded.
- **Mobile/PWA client (15 days):** technician-side geolocation client, the only data source (H1). Lands on FE, which has no stated PWA/background-geolocation experience (no roster).
- **Compliance/legal:** excluded, not engineering.
- **Providers and PO decisions:** map, routing, geocoding, SMS, email accounts and cost ceilings; not obtainable by engineering.

## Timeline Fit: NO

- Available 30 person-days vs required 98: 3.3x.
- BE: 10 days vs 51 absorbed (5.1x) or 36 own-work only (3.6x). FE: 10 vs 32 (3.2x). QA: 10 vs 15.
- **Sprints needed: 5 to 6 (BE-bound) for the full PRD**; 4 only if DevOps is supplied externally.

## Integration Touchpoints

Unchanged from the 4A report: complexity 8/10; 14 touchpoints, the top HIGH ones being the technician location client, persistent storage, live push, auth, coordinates and SMS/email providers (see the 4A report and enrichment section 4). The team change does not alter them.

## Prerequisites

Same 11 as the 4A report. Differences in who closes them with this team:
- Test framework install (prereq 7): QA, instead of BE/FE.
- Storage/hosting spike, auth, and flags (prereqs 3, 4, 11): all on the single BE.
- PWA geolocation spike (10b): FE.
- PRD revision, legal sign-off, provider decisions: unchanged, not engineering.

## Risk Summary

- RED (unchanged): H1 location source and client owner; H2/H5 storage and real-time hosting; H3/H4 privacy, consent, no auth; H6 no coordinates; H7 PRD has no acceptance criteria or NFRs.
- RED (changed): single BE is a single point of failure for H2, H4, H5; one absence stalls the critical path. DevOps and PWA still have no owner.
- AMBER: provider cost/quota (M3), customer contact/consent (M1), scheduling bug (M4), assignment write path (M8), type drift (M5), ingestion volume (M6), GPS vs manual status (M9), secrets (M2).
- GREEN (improved vs 4A): M7 test framework now owned; reusable zod/envelope/cache/provider-wrapper patterns still apply.

## Recommendation: DEFER

Same as 4A. Not REJECT. Do not commit the full PRD to a 2-week plan or run `/Breakdown` or `/CyclePlan` on it as written.

Conditions to move to PROCEED:
1. Revise the PRD and re-run `/PRDValidate` to at least 70 (acceptance criteria, security/privacy, location source, NFRs, scope).
2. PO confirms or replaces each carried ASSUMPTION (PWA client, seconds-level latency, suggest-only dispatch, campus coordinate table, ETA text only, persistent DB, consenting on-shift technicians).
3. Legal/privacy sign-off before any real location data.
4. Create `knowledge/team/team-roster.md` so capacity can be weighted by velocity and proficiency.
5. Close the BE gap: either budget 5 to 6 sprints with this team, or add DevOps support (drops to 4 sprints) or a second BE. Decide who owns the PWA client.
6. Storage, hosting and auth decisions made; SSE/polling, PWA geolocation and map-in-Next-14 spikes done.
7. Re-date the timeline (Q2 2026 has passed).

## What could fit in 2 weeks (SUGGESTION ONLY, not a commitment, not a PRD change)

Same Phase 1 prototype as 4A (simulated positions for the 5 seed technicians, hand-maintained campus coordinate table, zod-validated `POST /api/technicians/[id]/location` and `GET /api/technicians/locations` on a globalThis store with TTL, Live Map page with accessible list first, polling, staleness badge, nav entry, basic tests). Explicitly out: auth hardening beyond a documented stub, Proximity Dispatch, ETA, notifications, Route History, PWA client. Interim and demo-grade only; does not reduce any HIGH risk.

Work size is the 4A figure (about 25 person-days: BE 8, FE 8, QA 4, review 2, spikes 3), only reallocated:

| Role | Slice load | Capacity | Note |
|------|------------|----------|------|
| BE | about 10.5 (8 + 1 review + 1.5 spike) | 10 | zero buffer; was comfortable with 2 BE |
| FE | about 10.5 (8 + 1 review + 1.5 spike) | 10 | zero buffer |
| QA | 4 | 10 | about 6 spare days |

The slice fits only marginally on BE and FE. Suggested mitigation: QA uses spare days for the test framework, the simulated-position fixture and campus coordinate table, and the polling test harness, moving BE and FE to about 9.5 each. Treat the slice as at risk if the map library is not chosen before day 1.

## Comparison with 2 BE, 1 FE

| Dimension | 2 BE, 1 FE (4A) | 1 BE, 1 FE, 1 QA (this run) |
|-----------|-----------------|-----------------------------|
| Rating | LOW (RED) | LOW (RED) |
| Recommendation | DEFER | DEFER |
| Capacity (2 weeks) | 30 person-days (BE 20, FE 10) | 30 person-days (BE 10, FE 10, QA 10) |
| BE capacity vs BE need | 20 vs 66 absorbed (30 + review/release 6 + DevOps 15 + QA 15), 3.3x; 30 build alone, 1.5x | 10 vs 51 absorbed (DevOps 15 + 36 own), 5.1x; 36 own-work alone, 3.6x |
| Sprints needed (full PRD) | about 4 (bottleneck 4; 4A says 4 to 5 with ramp-up) | 5 to 6 (BE-bound); 4 if DevOps supplied externally |
| Bottleneck role | BE and FE nearly tied (3.3x and 3.2x) | BE, clearly (5.1x) |
| What fits in 2 weeks | Phase 1 slice, about 25 of 30 days, about 5 days buffer | Same slice, about 25 of 30 days, but BE and FE each about 10.5 of 10 (no buffer) unless QA absorbs fixtures and harness |
| Risk coverage | No QA: test framework and testing fall on BE/FE; two BEs cross-review backend | QA owns test framework, pipeline tests, a11y checks; one BE has no backend peer review and is a single point of failure for H2, H4, H5 |

Note: the 4A report states only "about 4 sprints, realistically 4 to 5" and 20 BE days of capacity; the per-role load figures for 4A in this table were derived with the same allocation rules used above and are for comparison only.

## Which composition to pitch (input for the tech lead's decision, not a decision)

| | 2 BE, 1 FE | 1 BE, 1 FE, 1 QA |
|--|-----------|------------------|
| For | Doubles BE capacity on the critical path; fewer sprints (about 4); BE peer review; slice has real buffer | Test framework and quality gate owned; safer slice quality; a11y and edge-case coverage; lower rework risk |
| Against | No QA: testing is absorbed or skipped; framework setup steals build days | BE is 5.1x overloaded, 5 to 6 sprints; single point of failure; slice has no buffer; QA idle after about sprint 2 |

Gaps neither composition closes:
- **DevOps:** needed in both. Without it 15 days land on BE (worse with one BE). A part-time DevOps or platform engineer for the storage/hosting spike, HTTPS, secrets and jobs is the cheapest way to cut about 2 sprints from the 1 BE plan.
- **Mobile/PWA-capable developer:** needed in both. The technician client is the only data source (H1), has no owner, and costs about 15 days on an FE with no stated experience. Alternatively PO descopes to simulated data for Phase 1.
- **Hybrid worth the tech lead's consideration:** 2 BE, 1 FE with QA borrowed part-time, or 1 BE, 1 FE, 1 QA plus a part-time DevOps. Not costed here.
- Neither composition removes the PRD, legal and provider blockers; those need the PO, not engineers.

All figures are provisional (confidence LOW) until the PRD is revised, the roster exists, and prerequisites are resolved.
