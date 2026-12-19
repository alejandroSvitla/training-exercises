---
title: "Real-Time Technician Tracking"
slug: real-time-technician-tracking
source: knowledge/prd/real-time-technician-tracking.md
sourceType: local-file
initiative: INI-LOCAL-real-time-technician-tracking
linear: skipped (stored locally only, by user choice)
author: unknown
version: unknown
date: unknown
importedAt: "2026-12-18T17:30:00-03:00"
status: breakdown
breakdownReport: docs/planning/prds/real-time-technician-tracking-breakdown.md
feasibilityReport: docs/planning/prds/real-time-technician-tracking-feasibility.md
feasibilityReportAlt: docs/planning/prds/real-time-technician-tracking-feasibility-1be-1fe-1qa.md
validationReport: docs/planning/prds/real-time-technician-tracking-validation.md
validationScore: 24
validationReportImplementability: docs/planning/prds/real-time-technician-tracking-validation-implementability.md
enrichmentReport: docs/planning/prds/real-time-technician-tracking-enrichment.md
enrichmentDepth: standard
enrichmentOverride: "enriched on needs-revision PRD by user choice (training)"
intakeNotes:
  - "The trailing training note in the source file was not copied; it is course material, not requirements."
  - "Missing sections flagged for validation: Target Users (only user stories), Acceptance Criteria, Constraints, Non-functional requirements, Security, Metadata (author/version/date)."
---

# PRD: Real-Time Technician Tracking

## Overview
Add real-time location tracking for field technicians to improve dispatch efficiency and provide customers with accurate ETAs.

## Problem Statement
Currently, dispatchers have no visibility into technician locations. They rely on phone calls and manual status updates, leading to:
- Inaccurate ETAs for customers
- Suboptimal routing and dispatch decisions
- Difficulty knowing who is closest to an emergency

## Proposed Solution
Implement a real-time tracking system that shows technician locations on a map and integrates with the dispatch workflow.

### Features
1. **Live Map View** — Show all active technicians on an interactive map
2. **ETA Calculation** — Automatic ETA based on technician location and traffic
3. **Proximity Dispatch** — Suggest nearest available technician for new requests
4. **Customer Notifications** — Send ETA updates to customers via SMS/email
5. **Route History** — Track daily routes for optimization and compliance

## User Stories
- As a dispatcher, I want to see all technicians on a map so I can make better assignment decisions
- As a customer, I want to know when the technician will arrive
- As a manager, I want to review route efficiency

## Technical Approach
Use GPS data from mobile devices. Store location data and display on map.

## Timeline
Target: Q2 2026

## Success Metrics
- Reduce average dispatch time by 30%
- Improve customer satisfaction scores

## Technical Context (Enrichment)

> Enrichment ran on a needs-revision PRD (validation 24%) by user override (training). Full report: [real-time-technician-tracking-enrichment.md](real-time-technician-tracking-enrichment.md). Depth: standard, 2026-12-18.

**Complexity:** XL overall, confidence low, uncertainty high (likely about 10 weeks engineering, range 6 to 16+, excluding a native mobile client and legal review).

**Key risks (HIGH):**
- No location source or technician client exists (no GPS producer in the repo).
- No persistent storage: data is read-only `src/data/seed.json`; `better-sqlite3` is installed but unused.
- Employee location privacy and consent requirements are undefined (no security section).
- No authentication on any API route; live positions would be exposed.
- No real-time push mechanism (SSE/WebSocket) and hosting target unknown.
- No coordinates: technician and request locations are free-text strings.

**Dependencies:** Internal: `src/app/api/technicians/route.ts`, `src/lib/service-request-store.ts`, `src/lib/service-request-schemas.ts` (zod and envelope patterns), `src/lib/scheduling.ts` (known bug), `Navigation.tsx`. External (none chosen): map, routing/traffic, geocoding, SMS, email, database, auth. Infrastructure: persistent DB, long-lived connection hosting, HTTPS, secrets, retention jobs.

**Open assumptions (need PO sign-off):** PWA location client, seconds-level latency, suggest-only dispatch, campus site coordinates, text-only ETA for customers, consent-based on-shift tracking. See the report for the full list.
