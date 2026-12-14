# Session 4: Results

**Date:** 2026-12-14
**Project:** ai-training-exercises (fork `alejandroSvitla/training-exercises`)
**Workflow:** Claude Workflow System 2.4.0, variant `nextjs-development`

Runs were timed from Git Bash with `claude -p '/StartSession ...'` (non-interactive). The times are wall-clock and include starting the Claude CLI.

## Exercise 1: Baseline session

| Run | Focus | Time | Recommended task |
|-----|-------|------|------------------|
| Baseline | none (general) | **32 s** | CLA-6 Inline AI Priority Triage |

Context loaded, in one parallel batch:
- `docs/planning/session-state.json`: previous session, saved current task, decisions, notes
- `docs/planning/CURRENT-STATE.md`: project status
- `git log --oneline -10` and `git status`
- Linear: issues in team Claude-course-svitla, project ai-training-exercises
- Workflow version check (skipped: `.claude/VERSION` is missing)

The plan recommended CLA-6 because it is the `currentTask` saved in session-state.json. It also mentioned CLA-5 as the option for bug work.

## Exercise 2: Focus mode comparison

| Focus | Time | Recommended first task | What changed |
|-------|------|------------------------|--------------|
| feature | not timed (interactive) | CLA-6 | Branch `feature/CLA-6-...` + `/ImplementFeature` |
| bug | not timed (interactive) | CLA-6 by the command's rule; CLA-5 suggested as the bug fit | CLA-5 is the only issue labeled Bug: `fix/CLA-5-zod-validation` + `/FixBug` |
| maintenance | **36 s** | Housekeeping before CLA-6 | Surfaced unclosed sessions, unassigned issues, stale notes, unused `better-sqlite3`, missing `.claude/VERSION` |

**Finding:** the command file (`.claude/commands/StartSession.md`) only records `focus` in session-state.json. It loads the same context for every mode, and its rule for the first task ignores focus (saved `currentTask` first, then highest priority). The differences above come from the model adapting the summary on its own, so they can vary between runs. `focus-mode-guide.md` says each mode loads different context (error logs for bug, specs for feature), but the installed command does not do that.

## Exercise 3: MCP configuration tuning

Changes:
- `.claude/settings.json`: added `workflow.taskManagement.startSession` with `maxItems: 10`, open states only (`started`, `unstarted`) and a reduced field list.
- `.claude/commands/StartSession.md`, step 5: the Linear query now uses `limit: 10`, open issues only, and only those fields. The values are written into the command so it does not need an extra round trip to read settings.json.

The team and project filters (Claude-course-svitla / ai-training-exercises) were already in `projectMetadata`.

| Run | Time |
|-----|------|
| Before (baseline) | 32 s |
| After tuning | **38 s** |

**Result: no measurable improvement.** The project has only 2 issues, so the Linear query was never the slow part. Most of the time goes to starting the CLI and the model's turns. In the tuned run the model also made a second Linear query on its own, because no issues were assigned to me. On a project with hundreds of issues, `maxItems` and the field list would matter more, for both time and context size.

## Exercise 4: Context switching

I ran `/StartSession` in a second repo, `AI-Training-GithubRepo/claude-workflow` (my fork of the workflow system), in read-only mode.

| | training-exercises | claude-workflow |
|-|--------------------|-----------------|
| Time | 32–38 s | 20 s |
| Command installed | yes (`.claude/commands/`) | no; Claude followed `base/commands/StartSession.md` by hand |
| Previous session | yes, with decisions and notes | none (no `docs/planning/`) |
| Linear | 2 issues (CLA-6, CLA-5) | offline, no project configured |
| Recommendation | CLA-6 | run `/SetupProjectMeta` first |

**Finding:** the context is fully per-project. It comes from each repo's `.claude/` and `docs/planning/`, so switching folders switches context with no extra steps.

## Exercise 5: Generated files

- `docs/planning/session-state.json`: session id, start time, status and focus, plus carried-over `work`, `decisions`, `notes`, `mcpConnections` and cached integrations (Linear, Coda, GitHub). Each `/StartSession` overwrites the `session` block. Because none of today's runs ended with `/EndSession`, the earlier ones were left open.
- `docs/planning/session-plan-2026-12-14.md`: the human-readable plan. There is one file per date, so every run today overwrote the previous one (feature → bug → general → maintenance → general). `/EndSession` deletes it, which is why the results are recorded here.
- `docs/planning/CURRENT-STATE.md`: not changed by `/StartSession`; only `/EndSession` updates it (last update 2026-12-13).

## Discussion questions

> Draft answers: review and adjust them to your own experience.

1. **Most useful context:** the carry-over from the previous session (saved task, decisions, notes) and the Linear table. Together they answer "what was I doing and what's next" without opening Linear or rereading notes.
2. **Missing:**
   - Focus modes that actually change the context loaded: recent errors or failing CI for `bug`, specs and PRDs for `feature`.
   - Issues assigned to nobody. The query looks only for my issues, and both open issues are unassigned.
   - A warning when an earlier session was never closed.
   - A plan file per run instead of one per day, so runs aren't overwritten.
3. **Focus mode for a typical day:** _(your answer)_

## Expected outcomes

- [x] Understand how StartSession loads context
- [x] Experience different focus modes
- [x] Optimized MCP configuration (applied; no speed gain measurable with 2 issues)
- [x] Comfortable with context switching between projects
