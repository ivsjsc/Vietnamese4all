# ADR-0001: Dedicated Vietnamese4all Monorepo in IVS GitHub Organization

- **ADR ID:** ADR-0001
- **Status:** `ACCEPTED`
- **Owner:** Product Owner & Lead Technical Architect
- **Date:** 2026-11-29

## Context
Vietnamese4all spans Next.js Web (Student Portal + CMS), React Native Android, Supabase Backend (PostgreSQL migrations + Edge Functions), and a schema-versioned Activity Engine. Sharing TypeScript types, Zod schemas, API contracts, and pure domain logic across platforms is essential to prevent schema drift and duplicated business logic.

## Decision
Establish a **dedicated Monorepo** for Vietnamese4all inside the IVS GitHub Organization using **`pnpm workspaces`**.
- Top-level workspace layout: `apps/web`, `apps/mobile`, `packages/*`, `supabase/`, `docs/`.
- Actual GitHub repository creation and remote setup remain deferred until TASK 003 / infrastructure execution approval (`UNKNOWN`: exact IVS GitHub Organization slug and branch protection rules).

## Alternatives Considered
1. **Polyrepo (separate repos for Web, Mobile, Backend):** Rejected due to overhead of publishing internal packages on every schema/contract change and high risk of Web/Mobile drift.
2. **Merge into an existing IVS education repository:** Rejected to preserve independent release cadence, clean migration history, and clear ownership.

## Consequences
- **Positive:** Single Source of Truth for types, Zod schemas, API contracts, and SQL migrations; atomic cross-platform PRs.
- **Trade-offs:** Requires selective CI execution (path filters or Turborepo) and CODEOWNERS governance for `supabase/migrations/` and `supabase/functions/`.

## Security / Privacy Impact
- Strict `.gitignore` for `.env*` and local signing keys.
- Branch protection and mandatory review on `supabase/` and `packages/schemas/`.

## Migration / Rollback Impact
- Greenfield initialization; `apps/web` and `apps/mobile` remain cleanly decoupled via workspace packages so either app can be extracted if ever required.
