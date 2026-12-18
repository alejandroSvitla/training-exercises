---
prd: real-time-technician-tracking
exercise: Session 7 / 5A
date: 2026-12-18
recommendation: DEFER
inputs:
  - real-time-technician-tracking-validation.md (24%)
  - real-time-technician-tracking-validation-implementability.md (15%)
  - real-time-technician-tracking-enrichment.md (XL, high uncertainty)
  - real-time-technician-tracking-feasibility.md (2 BE, 1 FE: LOW, DEFER)
  - real-time-technician-tracking-feasibility-1be-1fe-1qa.md (1 BE, 1 FE, 1 QA: LOW, DEFER)
---

# Tech Lead recommendation: Real-Time Technician Tracking

**DEFER: this does not ship in the next cycle.** The PRD scores 24% against a 70% threshold, and the full scope is about 98 person-days against 30 available, so it needs 4-6 sprints, not 2 weeks. The two blocking risks:

1. We would be collecting employee location data (PII) with no consent, retention or legal review, through APIs that today have no authentication.
2. No GPS source exists. The technician-side client (PWA or app) has no owner, and our team has no mobile, DevOps or QA capacity.

Before this enters Session 8's breakdown:

- The PO answers the validation questions, starting with update frequency, consent rules and acceptance criteria.
- The PRD is revised and re-validated to at least 70%.
- Legal signs off on tracking.
- We decide storage, hosting and auth.
- The scheduling.ts midnight bug is fixed.

If the PM needs something visible this cycle, the only candidate is a demo with simulated positions, framed as a spike rather than a commitment.
