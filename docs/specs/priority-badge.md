# Feature Spec: Priority Badge

> Session 11 Exercise 1 (time trial, round 2). Source: `exercises/session-11/README.md`.

## Requirements
- Colored badge next to each service request in the list, showing the priority text
- Emergency = red, Urgent = orange, Routine = blue, Low = gray

## Discovery
- The list renders in `src/components/service-requests/ServiceRequestsTable.tsx:161-164` (inline `<span>`); `src/app/service-requests/page.tsx` only imports the table
- Colors already exist in `getPriorityColor()` (`src/lib/utils.ts:9`) and match the requirement
- The same inline span is repeated in the detail page, AITriageModal, PriorityComparison and TriageResultCard (out of scope; follow-up)

## Design
- New `src/components/service-requests/PriorityBadge.tsx`: named export, server-compatible (no `'use client'`), props `priority: string`, `className?: string`
- Reuses `getPriorityColor()` and `cn()`; label capitalized (`emergency` → `Emergency`); unknown values fall back to gray
- Meaning is not conveyed by color alone: the visible text carries it (no `aria-label` on a plain `<span>`, which ARIA does not support on generic elements)
- No `cn()` helper exists in `src/lib/utils.ts` (despite the CLAUDE.md example), so classes are joined with a template string
- Replace the inline span in `ServiceRequestsTable.tsx`; drop the unused import

## Acceptance
- [ ] Four priorities render with the right colors and text in `/service-requests`
- [ ] `npm run lint` and `npm run build` pass
- [ ] No other file changes
