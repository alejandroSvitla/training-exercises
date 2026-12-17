---
id: session-6
title: "PRD: Session 6 — Sortable columns + Zod validation bug"
status: assessed
enriched: false
source: "Coda ai-training-exercises / PRD: Session 6 (https://coda.io/d/_d2ZHW7u5Ykd/_suxiWBZE)"
original: "Instructor's course doc k2U-31c43Y (not readable from this account)"
feasibility: docs/planning/prds/session-6-feasibility.md
updated: 2026-12-17
---

# PRD: Session 6

Local copy of the Coda page, reconstructed on 2026-12-17 from `exercises/session-6/README.md` and Linear CLA-5. Not enriched (`/PRDEnrich` is Session 7).

## 1. Feature: Sortable Columns for Service Requests Table

- `GET /api/service-requests` gains `sortBy` (`title`, `priority`, `status`, `category`, `createdAt`) and `sortOrder` (`asc` | `desc`).
- Priority sorts by severity: emergency > urgent > routine > low; unknown values last.
- Existing filters (`q`, `category`, `priority`, `status`) keep working with sorting.
- Invalid sort params return 400 (zod). Envelope `{ success: true, data }`.
- UI: sortable, keyboard-accessible headers (`aria-sort`) with active column and direction indicator; click toggles asc/desc.
- Out of scope: persisted sort preference, any database/schema layer.

Acceptance: priority desc returns emergency first and unknown last; header click re-orders and toggles; no stale results on rapid toggling; invalid params → 400; lint and build pass.

## 2. Bug Fix: Add Zod Validation to API Routes (CLA-5)

| Route | Current state | What is wrong |
|---|---|---|
| `POST /api/service-requests` | No validation | Accepts empty titles, invalid categories/priorities |
| `GET /api/service-requests` | Params read unvalidated | Invalid values silently return empty results |
| `POST /api/ai/triage` | Manual `if` checks | Should use zod schemas |

Error shape: `{ success: false, error: 'Validation failed', fields: { name: 'message' } }`. Malformed JSON → 400. Code marked `DELIBERATE VULNERABILITY` stays unchanged.
