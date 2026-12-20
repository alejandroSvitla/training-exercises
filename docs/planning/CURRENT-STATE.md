# Current Development State

> Last Updated: 2026-12-20T11:17:00-03:00
> Session: session-2026-12-20-1049 (ended)

## Active Work

### In Progress
- Session 11 (Measuring Success): PriorityBadge component + time trial and ROI worksheet on `feature/session-11` (uncommitted).
- Security backlog CLA-13..CLA-25 (Backlog) from the audit: deliberate training vulnerabilities, do not fix unless an exercise asks.
- CLA-6 Inline AI Priority Triage (High). Implemented and reviewed, merged to main via PR #1. Open: E2E tests with AI mock (decision pending), manual browser check, low review findings.

### Active Worktrees
- None

### Blocked
- None

### Recently Completed
- Session 10 vulnerability hunt merged (PR #5, `d55d3e3`)
- Session 9 PRD creation merged (PR #4, `bd940de`); Session 8 planning merged (PR #3, `b6e441e`)
- Session 7 PRD pipeline merged to main (PR #2, `fdff215`)
- Session 7 pipeline: intake, validate (all + implementability), enrich (standard), feasibility (2 teams), recommendation
- feature/session-6 merged to main (PR #1, `06a5041`)
- CLA-5 Add Zod Validation to API Routes (`834f24f`)
- CLA-7 Sortable columns and test plans

## Next Priorities

1. Commit Session 11 on `feature/session-11`, PR to main
2. Session 12 capstone: 30/60/90 rollout plan with baseline (MCP prompts), scorecard and ROI range
3. Session 10 homework: NIST-headed AI policy, governance checklist, AI inventory, 30/60/90 plan (Session 12)
4. Homework: `/CycleStatus`, `/CycleRetro`, `/CycleSummary` (S8); `/PRDSequence` (S7)
5. CLA-6 E2E decision and close

## Open Questions

- Original course PRDs (Coda doc k2U-31c43Y) are not readable; own copies are reconstructions
- Restore `.github/workflows` and add ANTHROPIC_API_KEY to the fork's secrets? (no paid API key decided so far)
- Enable cycles in Linear team CLA and map roster names to Linear users before any real `/CycleCommit`
- Define a team T-shirt to person-days mapping (feasibility agent assumed S=3, M=8, L=20, XL=40)

## Technical Debt

- `ServiceRequest`/`Technician` types in `src/types/index.ts` disagree with `seed.json` and `src/lib/seed.ts`
- `src/lib/scheduling.ts` midnight-crossing bug (blocks Proximity Dispatch in the tracking PRD)
- No test framework installed (CLA-5 and CLA-6 DoD both ask for Playwright)
- No authentication on any API route (CLA-15)
- npm audit: 21 vulnerabilities incl. next 14.2.35 critical (CLA-8, CLA-9)
- POST `/api/service-requests` returns 201 but does not persist; IDs collide (`length+1`, CLA-20)
- `PRIORITIES`/`CATEGORIES` duplicated in `triage-schemas.ts` and `service-request-schemas.ts`
- `/api/ai/triage` validation errors use `fieldErrors` instead of `fields`
- POST `/api/service-requests` does not write to the in-memory store; store resets on server restart
- Deliberate vulnerabilities are training material for Sessions 5 & 10: do not fix
- `better-sqlite3` installed but unused
- No `cn()` helper in `src/lib/utils.ts` (CLAUDE.md example uses it); priority span still inline in 4 places besides PriorityBadge

## Notes

- origin = alejandroSvitla/training-exercises (fork); upstream = RedBlueAI/training-exercises (read-only)
- Agent worktrees (`isolation: worktree`) start from `main`: tell agents to reset to the working branch first
- PRD reports live only in `docs/planning/prds/` (no Linear/Coda write-back except intake and breakdown)
- Coda: own doc `ai-training-exercises` holds "PRD: Session 6" and "PRD: Inline AI Priority Triage"

---

*This file is automatically updated by the session management system.*
*Manual edits will be preserved but may be reformatted.*
