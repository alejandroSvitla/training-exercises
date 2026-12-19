# Current Development State

> Last Updated: 2026-12-19T10:32:00-03:00
> Session: session-2026-12-19-1016 (ended)

## Active Work

### In Progress
- Session 8 (Work Breakdown & Cycle Planning): exercises done on `feature/session-8`. Roster in `knowledge/team/`, breakdown (57 items, 372.6h, ~2.8 cycles), draft cycle `cycle-2026-12-21` with scope adjustment v2 and commit dry run. Docs not yet committed.
- CLA-6 Inline AI Priority Triage (High). Implemented and reviewed, merged to main via PR #1. Open: E2E tests with AI mock (decision pending), manual browser check, low review findings.

### Active Worktrees
- None

### Blocked
- None

### Recently Completed
- Session 7 PRD pipeline merged to main (PR #2, `fdff215`)
- Session 7 pipeline: intake, validate (all + implementability), enrich (standard), feasibility (2 teams), recommendation
- feature/session-6 merged to main (PR #1, `06a5041`)
- CLA-5 Add Zod Validation to API Routes (`834f24f`)
- CLA-7 Sortable columns and test plans

## Next Priorities

1. Commit Session 8 docs and roster on `feature/session-8`, PR to main
2. Session 9: AI-assisted research & PRD creation
3. Homework: `/CycleStatus`, `/CycleRetro`, `/CycleSummary` (S8); `/PRDSequence` with `field-service-dashboard` (S7)
4. CLA-6 E2E decision and close

## Open Questions

- Original course PRDs (Coda doc k2U-31c43Y) are not readable; own copies are reconstructions
- Restore `.github/workflows` and add ANTHROPIC_API_KEY to the fork's secrets? (no paid API key decided so far)
- Enable cycles in Linear team CLA and map roster names to Linear users before any real `/CycleCommit`
- Define a team T-shirt to person-days mapping (feasibility agent assumed S=3, M=8, L=20, XL=40)

## Technical Debt

- `ServiceRequest`/`Technician` types in `src/types/index.ts` disagree with `seed.json` and `src/lib/seed.ts`
- `src/lib/scheduling.ts` midnight-crossing bug (blocks Proximity Dispatch in the tracking PRD)
- No test framework installed (CLA-5 and CLA-6 DoD both ask for Playwright)
- No authentication on any API route
- `PRIORITIES`/`CATEGORIES` duplicated in `triage-schemas.ts` and `service-request-schemas.ts`
- `/api/ai/triage` validation errors use `fieldErrors` instead of `fields`
- POST `/api/service-requests` does not write to the in-memory store; store resets on server restart
- Deliberate vulnerabilities are training material for Sessions 5 & 10: do not fix
- `better-sqlite3` installed but unused

## Notes

- origin = alejandroSvitla/training-exercises (fork); upstream = RedBlueAI/training-exercises (read-only)
- Agent worktrees (`isolation: worktree`) start from `main`: tell agents to reset to the working branch first
- PRD reports live only in `docs/planning/prds/` (no Linear/Coda write-back except intake and breakdown)
- Coda: own doc `ai-training-exercises` holds "PRD: Session 6" and "PRD: Inline AI Priority Triage"

---

*This file is automatically updated by the session management system.*
*Manual edits will be preserved but may be reformatted.*
