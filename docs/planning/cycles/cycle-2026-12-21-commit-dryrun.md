---
cycle: cycle-2026-12-21
command: /CycleCommit cycle="2026-12-21" adjustments="add:WI-058,remove:WI-003,remove:WI-005,remove:WI-016" dryRun=true
date: 2026-12-19
mode: dry run (nothing created in Linear, no Slack post)
---

# Cycle Commit — DRY RUN

## Would commit
- **Cycle:** Ship technician tracking MVP, or what fits in two weeks (simulated live map slice)
- **Linear team:** Claude-course-svitla (CLA), project ai-training-exercises
- **Linear URL:** none (dry run)
- **Duration:** Mon 2026-12-21 to Fri 2027-01-01 (2 weeks, 8 working days; Dec 25 and Jan 1 holidays)
- **Items Assigned:** 11 issues (Alice 6, Bob 2, Carol 3) + reserved time (Bob: 2h pairing WI-004, 2h second review WI-058)
- **Milestones Set:** 3
- **Team Notified:** No (Slack MCP not configured; kickoff message below)

## Adjustments applied
- **Added:** WI-058 Security review: threat model for location data and review of WI-009/010 (Alice, 4.0h; Bob 2.0h second reviewer)
- **Removed:** WI-003 Spike: PWA geolocation client (deferred, Bob out 3 days)
- **Removed:** WI-005 Spike: routing/ETA provider (deferred, Bob out 3 days)
- **Removed:** WI-016 Feature flag and rollback switch (moved to stretch, keeps Alice under 90%)
- **Rebalance check:** Alice 32.4/38.4h (84%), Bob 16.3/19.2h (85%), Carol 31.5/38.4h (82%). All under the 90% cap. Team 80.2/96.0h (83.5%).

## Linear mapping (what each issue would get)

| WI | Title | Assignee | Priority | Estimate (h) | Labels | Milestone |
|---|---|---|---|---|---|---|
| WI-001 | Spike: hosting target and real-time transport | Alice | Urgent (P1) | 6.4 | Spike, Infrastructure | M1 Dec 24 |
| WI-002 | Spike: persistent storage engine | Alice | Urgent (P1) | 4.8 | Spike, Backend | M1 Dec 24 |
| WI-004 | Spike: map library in Next 14 plus accessible list | Carol | Urgent (P1) | 9.0 | Spike, Frontend | M1 Dec 24 |
| WI-006 | Install test framework | Bob | Urgent (P1) | 6.3 | Testing | M1 Dec 24 |
| WI-007 | Reconcile types with seed.json and add location types | Bob | Urgent (P1) | 6.0 | Backend | M1 Dec 24 |
| WI-009 | Location zod and route-param schemas | Alice | Urgent (P1) | 4.8 | Backend | M2 Dec 30 |
| WI-010 | Persistent location storage layer (gated Dec 23) | Alice | Urgent (P1) | 6.4 | Backend, Database | M2 Dec 30 |
| WI-011 | Test: storage layer | Alice | High (P1) | 6.0 | Testing | M2 Dec 30 |
| WI-028 | Live map client component (simulated data) | Carol | High (P1) | 12.0 | Frontend | M2 Dec 30 |
| WI-030 | Live Map page, accessible list, nav entry | Carol | High (P1) | 10.5 | Frontend | M2 Dec 30 (in review) |
| WI-058 | Security review: threat model + storage/schema review | Alice | Urgent (P1) | 4.0 | Security | M3 Dec 31 |

Fields per issue: title, team, project, cycle, priority, estimate (hours, not points), labels, assignee, milestone, blocked-by links from the breakdown dependency graph, description with Overview / Deliverables / Definition of Done.

## Blockers to a real commit (found while dry-running)
1. **No Work Items exist in Linear.** `/Breakdown` ran with `dryRun=true`, so WI-001..057 are only in the Markdown file, and WI-058 exists only in the adjustment. A real commit needs `/Breakdown` without dry run (creates 57 issues) or creating only the 11 scoped items.
2. **No cycles in team CLA.** `list_cycles` returned none; cycles may be disabled for the team. Enable cycles in Linear team settings first.
3. **Alice, Bob and Carol are not Linear users** (training roster). Assignees would fail; map roster names to real Linear users or leave unassigned.
4. **Preconditions still open:** PO sign-off on A1-A7, legal sign-off, CLA-6 merge, scheduling.ts bug. Committing scope that depends on them is allowed only for the gated/simulated items listed in the plan.
5. **Slack not configured:** kickoff must be posted by hand.

## Preview: first two issues as they would be created

### Issue 1 — WI-006 Install test framework
- **Team / project:** CLA / ai-training-exercises · **Cycle:** cycle-2026-12-21 · **Milestone:** M1 Decisions and foundations (Dec 24)
- **Assignee:** Bob · **Priority:** Urgent · **Estimate:** 6.3h (4-5h baseline x1.25, testing skill 3) · **Labels:** Testing
- **Blocks:** 23 test items (WI-011, WI-029, …)

```markdown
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
```

### Issue 2 — WI-058 Security review: location data threat model and storage review
- **Team / project:** CLA / ai-training-exercises · **Cycle:** cycle-2026-12-21 · **Milestone:** M3 Security review (Dec 31)
- **Assignee:** Alice (second reviewer: Bob, 2h) · **Priority:** Urgent · **Estimate:** 4.0h (4-5h baseline x0.8) · **Labels:** Security
- **Blocked by:** WI-009, WI-010

```markdown
## Overview
Technician location is personal data (PII). Before any real device data is collected, the team needs a written threat model and a second-person review of the location schemas and storage built this cycle. Added in scope adjustment v2.

## Deliverables
- Threat model note for technician location data: assets, actors, access roles, consent, retention, abuse cases
- Review of WI-009 (schemas) and WI-010 (storage) by someone other than the author
- Findings logged as work items for the next cycle

## Definition of Done
- [ ] Threat model note committed under docs/
- [ ] WI-009 and WI-010 reviewed by Bob; review comments resolved or logged
- [ ] Confirmed: no real location data, no secrets in code or docs
- [ ] Zod validation and `{ success, data }` / `{ success, error }` envelope verified on new routes
- [ ] Follow-up items created for every open finding
```

## Kickoff message (copy-ready, Slack not configured)

> **Cycle 2026-12-21 kickoff: technician tracking, simulated live map slice**
> Dates: Mon Dec 21 to Thu Dec 31 (Dec 25 and Jan 1 off). Goal: the full MVP does not fit (about 3.5x capacity); this cycle lands decisions, foundations and a live map on simulated data. No real location data.
> Milestones: **Dec 24** decisions and foundations (spikes, test framework, types) · **Dec 30** simulated live map slice · **Dec 31** security review.
> Alice: spikes (hosting, storage), schemas, storage + tests, security review. Bob (3 days out): test framework, types, pairing and review. Carol: map spike, live map component and page.
> Gate Dec 23: storage work starts only with the storage decision and PO acknowledgement of A6. Still waiting on PO sign-off (A1-A7) and legal.
