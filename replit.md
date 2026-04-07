# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### BJJ Roll Log (`artifacts/bjj-roll-log`)
- **Kind**: react-vite web app
- **Preview path**: `/`
- **Description**: Mobile-friendly personal web app for logging Brazilian jiu-jitsu rolls
- **Storage**: 100% localStorage (no backend, no login required)
- **Features**:
  - User profile (name, age, height, weight, belt)
  - Opponents management (add, edit, view, delete)
  - Roll log (opponent, date, duration, result, ending type, submission details, notes)
  - Statistics (win rate, totals, mat time, submission frequency)
- **Pages**: Profile (`/`), Opponents (`/opponents`), Rolls (`/rolls`), Stats (`/stats`)
- **Key files**:
  - `src/lib/storage.ts` — localStorage read/write helpers and stats computation
  - `src/lib/constants.ts` — belt options/colors, submission types
  - `src/pages/ProfilePage.tsx`
  - `src/pages/OpponentsPage.tsx`
  - `src/pages/RollsPage.tsx`
  - `src/pages/StatsPage.tsx`

### API Server (`artifacts/api-server`)
- **Kind**: Express 5 REST API
- **Preview path**: `/api`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
