---
schemaVersion: 1.0
team: field-service
updated: 2026-12-19
defaults:
  hoursPerDay: 6
  capacityPercent: 80
  workingDaysPerWeek: 5
roleAbbreviations:
  BE: backend
  FE: frontend
  FS: fullstack
  QA: testing
  DO: devops
setupDefaults:                # starting values /SetupWorkflow writes for new
  velocityBySeniority:        # members; refine from actuals over time
    junior: 1.5
    mid: 1.0
    senior: 0.8
    staff: 0.7
  startingSkills:
    primary: 3
    other: 2
estimation:
  proficiencyMultipliers:     # out-of-area estimate adjustment by skill level
    "4-5": 1.0                # no adjustment
    "3": 1.25
    "2": 1.5
    "1": do-not-assign        # flag for reassignment or pairing instead
---

# Team Roster

Source of truth for planning and estimation. Every planning command
(/CyclePlan, /PRDFeasibility, /Breakdown, /PRDSequence) loads this file.
Update it whenever someone joins, leaves, changes role, or demonstrably
levels up. Log every change in the Change Log at the bottom.

**What does each field mean and what should I update?** See README.md in
this folder.

This is the training team for the Session 8 exercises (Alice, Bob, Carol).
Values are first-guess setup defaults, not measured actuals.

## Alice

```yaml
name: Alice
role: backend
seniority: senior
velocityFactor: 0.8
allocation: 100
skills:
  backend: 5
  frontend: 2
  database: 4
  infrastructure: 4
  testing: 3
```

Alice is the senior backend engineer and owns the API routes, data storage
and infrastructure decisions (hosting, real-time transport). Strongest on
service design, zod validation and performance. Avoid assigning her deep UI
or styling work. Provides review coverage for all backend changes; key-person
risk on storage, auth and the live-update mechanism.

## Bob

```yaml
name: Bob
role: fullstack
seniority: mid
velocityFactor: 1.0
allocation: 80                # 2 of 10 days on support/on-call rotation
skills:
  backend: 4
  frontend: 4
  database: 3
  infrastructure: 2
  testing: 3
```

Bob is a mid-level full-stack engineer who works across Next.js API routes
and React pages. Good fit for end-to-end slices that touch both an endpoint
and its UI. At 80% allocation because of the on-call rotation; plan his
capacity accordingly. Needs review on infrastructure changes.

## Carol

```yaml
name: Carol
role: frontend
seniority: junior
velocityFactor: 1.5
allocation: 100
skills:
  backend: 2
  frontend: 3
  database: 1
  infrastructure: 1
  testing: 2
```

Carol is a junior frontend engineer focused on React components, Tailwind
styling and accessibility. Give her well-scoped UI items with clear
acceptance criteria. Do not assign database or infrastructure work solo;
pair her with Bob or Alice on anything that touches the API. Needs review
on all changes.

## Change Log

| Date | Change | Reason |
| --- | --- | --- |
| 2026-12-19 | Initial roster: Alice (senior BE), Bob (mid FS, 80%), Carol (junior FE) | Session 8 exercises |
