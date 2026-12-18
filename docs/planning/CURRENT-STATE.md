# Current Development State

> Last Updated: 2026-12-17T21:14:00-03:00
> Session: session-2026-12-17-2058 (ended)

## Active Work

### In Progress
- CLA-6 Inline AI Priority Triage for Service Requests (High). Implemented and reviewed on `feature/session-6` (store + PATCH, modal UI, fixes). Open: E2E tests with AI mock (decision pending), manual browser check, low review findings.

### Active Worktrees
- None (agent worktrees removed after merge)

### Blocked
- None

### Recently Completed
- CLA-5 Add Zod Validation to API Routes (`834f24f`, Done 2026-12-17)
- CLA-7 test plans for Service Requests page and route (`b72dbd7`)
- CLA-7 Sortable columns for Service Requests table (`24c80a3`)
- `dev-manager` agent created (`.claude/agents/dev-manager.md`)

## Next Priorities

1. Decide CLA-6 E2E work: do now (Playwright + `@axe-core/playwright` + `E2E_MOCK_AI` in `groq.ts`, ~1.5-2 h) or split into a new issue; then close CLA-6
2. Manual browser check of the triage modal
3. Push `feature/session-6`
4. Session 6 debrief questions, then Session 7

## Open Questions

- Original course PRDs (Coda doc k2U-31c43Y) are not readable; own copies are reconstructions
- Restore `.github/workflows` and add ANTHROPIC_API_KEY to the fork's secrets? (no paid API key decided so far)

## Technical Debt

- `ServiceRequest` type in `src/types/index.ts` disagrees with `seed.json`
- No test framework installed (CLA-5 and CLA-6 DoD both ask for Playwright)
- `PRIORITIES`/`CATEGORIES` duplicated in `triage-schemas.ts` and `service-request-schemas.ts`
- `/api/ai/triage` validation errors use `fieldErrors` instead of `fields`
- POST `/api/service-requests` does not write to the in-memory store; store resets on server restart
- Deliberate vulnerabilities are training material for Sessions 5 & 10: do not fix
- `better-sqlite3` installed but unused

## Notes

- origin = alejandroSvitla/training-exercises (fork); upstream = RedBlueAI/training-exercises (read-only)
- Agent worktrees (`isolation: worktree`) start from `main`: tell agents to reset to the working branch first
- Coda: own doc `ai-training-exercises` holds "PRD: Session 6" and "PRD: Inline AI Priority Triage"; local copy in `docs/planning/prds/`

---

*This file is automatically updated by the session management system.*
*Manual edits will be preserved but may be reformatted.*
