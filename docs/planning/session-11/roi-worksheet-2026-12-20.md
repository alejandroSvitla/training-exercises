# ROI Measurement Worksheet — Session 11 (2026-12-20)

Template: `exercises/session-11/roi-worksheet.md`. Values marked **(est.)** are estimates, **(assumption)** are Claude's draft assumptions for the user to adjust, **N/A** were not measured.

## Part 1: Time Trial Results

### Task: Priority Badge Component

| Metric | Without AI | With AI | Delta |
|--------|-----------|---------|-------|
| Time to complete (min) | 360 (est., user) | 3 (measured, 10:57:15–11:00:20) + ~1 min human check | ~356 min (est. vs measured) |
| Lines of code written | ~15 (est.) | 19 new + 3 changed | ~+7 |
| Bugs found in self-review | N/A | 2 (invalid `aria-label` on `<span>`; `cn()` helper from CLAUDE.md does not exist) | N/A |
| Times consulted docs/SO | N/A | 0 (read existing code: `getPriorityColor()`, table component) | N/A |
| Understanding score (1-5) | N/A | 5 (user) | N/A |
| Satisfaction score (1-5) | N/A | 5 (user) | N/A |
| Would pass code review? (Y/N) | N/A | Y (lint, types, build pass; colors checked in browser) | N/A |

### Key Observations
- **Where AI helped most:** finding what already existed (colors in `getPriorityColor()`, the span lives in `ServiceRequestsTable.tsx`, not `page.tsx`) before writing anything.
- **Where AI got in the way:** it followed a CLAUDE.md example (`cn()`) that does not exist in the code, and added an invalid `aria-label`. Both caught in self-review.
- **Trust and verification:** trusted after verifying: lint, type check, build, and the user's browser check plus line-by-line read (understanding 5).
- **Caveats:** round 1 is an estimate, not a measurement; this is a single-task lab number (the kind the vendor-ROI slide warns about). Use it to calibrate perception, not as ROI input.

---

## Part 2: Daily Extrapolation (assumption)

- Routine feature work: 1 task/day × 15 min saved = 15 min/day
- Code reviews: 2 reviews/day × 3 min saved = 6 min/day
- Bug investigation: 0.5 bugs/day × 10 min saved = 5 min/day
- Documentation: 1 doc/day × 3 min saved = 3 min/day
- Sprint planning: 1 hour/week × 10% reduction = ~1 min/day

**Total estimated daily savings: ~30 minutes (≈2.5 h/week)**

Deliberately far below the time trial: the trial compares a guess with a tiny task, and the METR perception gap (19% slower, felt 20% faster) says to discount.

---

## Part 3: Team ROI Projection

| Factor | Your Estimate | Industry Benchmark |
|--------|--------------|-------------------|
| Dev hours saved per week (per person) | 1 / 2.5 / 5 (low / expected / high) | 5-10 hrs (used only as the high case) |
| Bugs caught pre-production (% improvement) | Not measured; needs baseline (Session 10 audit found 15 issues the team had missed) | 15-30% |
| Documentation time reduction | ~50% (assumption) | 60-80% |
| New hire ramp-up reduction (weeks) | ~1 week (assumption) | 2-4 weeks |
| Sprint planning time reduction | 10-20% (assumption; Session 8 /Breakdown + /CyclePlan) | 30-50% |

### Annual Financial Impact

```
Team size: 3 (training roster: Alice, Bob, Carol)
Avg hourly cost (loaded): $60 (assumption)
Hours saved/person/week: 1 / 2.5 / 5 (low / expected / high)

Annual savings = Team × Hours × 50 weeks × Hourly Cost
  low      = 3 × 1   × 50 × $60 = $9,000
  expected = 3 × 2.5 × 50 × $60 = $22,500
  high     = 3 × 5   × 50 × $60 = $45,000

Tool cost (annual): 3 seats × $150/month × 12 = $5,400 (assumption)
Net ROI: $3,600 (low) / $17,100 (expected) / $39,600 (high)
```

---

## Part 4: Qualitative Impact (1=worse, 3=same, 5=much better)

- Developer satisfaction: 5 (user, time trial)
- Code quality consistency: 4 (assumption: workflow + CLAUDE.md conventions)
- Knowledge sharing across team: 4 (assumption: specs, session summaries, knowledge/)
- Onboarding experience: 4 (assumption: /StartSession context)
- Process compliance: 4 (assumption: quality gates, /ReviewCode)
- Innovation/experimentation: 4 (assumption)

---

## Part 5: Presentation Prep

**Elevator pitch:**
"We timed a small UI task: about 6 hours estimated by hand versus 3 measured minutes with our AI workflow, with the code reviewed and understood. For a 3-person team that projects to $3.6k–$39.6k net per year, which we will confirm with an 8–12 week baseline."

- Metric: time to complete a routine UI component
- Before: ~360 min (estimated)
- After: 3 min (measured) + ~1 min human check
- Business impact: $3.6k–$39.6k net per year for 3 developers (range, assumptions stated)

---

## Debrief

1. **Was the time savings what you expected?**
   Much bigger than expected, but the 6 hours was a guess, not a measurement. The real gap is surely smaller.
2. **Did you trust the AI output more or less than your manual work?**
   I trusted it after checking: I read every line and saw the colors in the browser. Without that I wouldn't ship it.
3. **Which tasks show the highest ROI?**
   Small, repetitive tasks where the pattern already exists: UI pieces, docs, reviews and planning drafts.
4. **Which tasks show negative ROI?**
   Tasks that need business or security judgment, like logins or request limits, or with unclear requirements.
5. **How would you present this to leadership?**
   Lead with time saved, show the quality checks next to it, give a range instead of one number, and ask for a baseline.
