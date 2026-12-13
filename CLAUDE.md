# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

## Project Overview

**ai-training-exercises**: Next.js training app for the Svitla AI-Assisted SDLC course. A field-service demo (service requests, technicians, dashboard, AI triage via Groq) using the App Router with TypeScript.

### Current Focus
Session 3 complete – Claude Workflow System installed (nextjs-development), first /StartSession run. Next: Session 4 (context-aware development); open Linear issues CLA-6 (AI priority triage) and CLA-5 (Zod validation).

## Tech Stack

| Dependency | Version | Notes |
|------------|---------|-------|
| Next.js (App Router) | 14.2.35 | Not 15: no async `params`/`cookies()` APIs |
| React / React DOM | ^18 | |
| TypeScript | ^5 | strict mode |
| Tailwind CSS | ^3.4.1 | with PostCSS ^8 |
| zod | ^4.3.6 | v4 API (not v3) |
| groq-sdk | ^0.37.0 | AI triage, server-side only |
| better-sqlite3 | ^12.6.2 | installed but unused; data comes from `src/data/seed.json` |
| ESLint | ^8 | `eslint-config-next` 14.2.35 |

## Repository Structure

```
src/
├── app/                  # Next.js App Router pages and layouts
│   ├── api/              # API routes: ai/, service-requests/, technicians/
│   ├── ai-triage/        # AI triage page (Groq)
│   ├── dashboard/        # Dashboard page
│   ├── service-requests/ # List + [id] detail
│   ├── technicians/      # Technicians page
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Home page
├── components/           # React components (Navigation.tsx)
├── data/seed.json        # Seed data (no database)
├── lib/                  # groq.ts, scheduling.ts, seed.ts, utils.ts, legacy/
└── types/                # TypeScript type definitions
docs/                     # planning/, specs/, reports/, ebooks/
knowledge/                # prd/, architecture/
exercises/                # Course exercises per session
```

## Development Guidelines

### Next.js Patterns

#### Server vs Client Components
- **Default to Server Components** - they render on the server and reduce client bundle size
- Use `'use client'` directive only when you need:
  - Event handlers (onClick, onChange, etc.)
  - Browser APIs (window, document, localStorage)
  - State or effects (useState, useEffect)
  - Client-side libraries

#### Data Fetching
```typescript
// Prefer server-side data fetching in components
async function Page() {
  const data = await getItems();
  return <ItemList items={data} />;
}

// Use server actions for mutations
'use server'
async function createItem(formData: FormData) {
  await saveItem(formData);
  revalidatePath('/items');
}
```

#### Route Organization
- Use route groups `(name)` for shared layouts without URL impact
- Use dynamic routes `[param]` for parameterized pages
- Use catch-all routes `[...slug]` for flexible paths
- Place API routes in `app/api/`

### Code Style

- Use TypeScript strict mode
- Follow ESLint configuration
- Use Prettier for formatting
- Prefer named exports over default exports
- Use absolute imports with `@/` prefix

### Component Patterns

```typescript
// Standard component structure
import { type FC } from 'react';
import { cn } from '@/lib/utils';

interface ComponentProps {
  className?: string;
}

export const Component: FC<ComponentProps> = ({ className }) => {
  return <div className={cn('base-styles', className)} />;
};
```

### API Routes

```typescript
// Standard API route structure
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const schema = z.object({ /* validation */ });

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = schema.parse(body);
    // ... handle request
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
```

## Workflow Integration

This project uses the Claude Workflow System for development operations.

### Available Commands
- `/StartSession` - Initialize a development session
- `/EndSession` - Close session and optionally trigger CI
- `/SessionStatus` - View current session state
- `/CreateComponent` - Create a new React component
- `/CreateAPIRoute` - Create a new API route
- `/ImplementFeature` - Start feature implementation workflow
- `/FixBug` - Start bug investigation workflow
- `/ReviewCode` - Request code review
- `/GenerateTests` - Generate test specifications

### Session Management
- Start each development session with `/StartSession`
- Session state is tracked in `/docs/planning/session-state.json`
- End sessions with `/EndSession` to persist progress

## Environment Setup

### Prerequisites
- Node.js 18+
- npm
- Groq API key (free tier) – no database; data comes from `src/data/seed.json`

### Installation
```bash
npm install
```

### Environment Variables
Copy `.env.example` to `.env.local` and configure:
```
GROQ_API_KEY=gsk_...   # https://console.groq.com
```
Never commit `.env.local` or put keys in this file.

### Development Server
```bash
npm run dev
```

### Running Tests
No test script is configured yet (`package.json` has `dev`, `build`, `start`, `lint`).
```bash
npm run lint        # ESLint (next lint)
```

### Building
```bash
npm run build       # Production build
npm run start       # Start production server
```

## Key Directories

| Directory | Purpose |
|-----------|---------|
| `/docs/planning/` | Session plans and current state |
| `/docs/specs/` | Technical specifications |
| `/knowledge/prd/` | Product requirements documents |
| `/knowledge/architecture/` | Architecture documentation |

## Important Conventions

### Commit Messages
Follow conventional commits:
```
type(scope): description

feat(auth): add OAuth login
fix(api): handle null response
docs(readme): update setup instructions
```

### Branch Naming
- Features: `feature/{issue-id}-{description}`
- Bug fixes: `fix/{issue-id}-{description}`
- Refactoring: `refactor/{description}`

### Team Conventions (enforced in code review)
- **Every API route validates its input with zod** (body, query params, route params) before using it; invalid input returns 400. Tracked in CLA-5.
- **API responses use one envelope**: `{ success: true, data }` on success, `{ success: false, error }` on failure, as `/api/service-requests` already does.
- **No secrets in code or docs**: the Groq key and any other credential live only in `.env.local`; never in source, `CLAUDE.md` or `knowledge/`.

```
┌──────────────────────────────────────────────────────────────────────┐
│ DELIBERATE VULNERABILITIES: code marked "⚠️ DELIBERATE VULNERABILITY" │
│ is intentional training material (Sessions 5 & 10). Do NOT fix,      │
│ refactor or remove it unless the current exercise explicitly asks.   │
└──────────────────────────────────────────────────────────────────────┘
```

### Testing
- No test framework is installed yet; do not assume Jest, Vitest, React Testing Library or MSW exist
- When tests are added: React Testing Library for components, MSW for API mocking (add the dependencies first)
- Aim for meaningful coverage, not 100%

### Accessibility
- All interactive elements must be keyboard accessible
- Use semantic HTML elements
- Include ARIA attributes where needed
- Test with screen readers

## Agent Routing

This project uses the **nextjs-development** variant. When performing coding tasks:
- Prefer the variant's specialists for work in their domain
- Variant agents:
  - `nextjs-specialist` – App Router architecture, server/client components, data fetching, build config
  - `react-component-writer` – React components with TypeScript, styling and tests
  - `api-route-designer` – Next.js API routes with validation and error handling
- Fall back to the base `code-writer` for generic code no specialist covers (build scripts,
  config, plain utility modules)
- Base agents retained for: review, testing, documentation, planning, analysis

## MCP and Integrations

- **Linear**: team `Claude-course-svitla` (CLA), project `ai-training-exercises` – see `.claude/settings.json` projectMetadata
- **Coda (Superhuman Docs)**: see `.claude/settings.json` projectMetadata
- **GitHub**: via `gh` CLI
- If an MCP server fails once, skip it for the session and continue.
