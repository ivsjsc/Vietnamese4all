# Shared Packages & Monorepo Boundaries — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS08 — API & Shared Packages  
**Related ADR:** `ADR-0001` (`ACCEPTED`), `ADR-0006` (`ACCEPTED`)  
**Date:** 2026-11-29

---

## 1. Validated Monorepo Package Boundaries

All shared packages live under `packages/*` in the `pnpm` workspace and compile as **pure, framework-agnostic TypeScript** (strict mode, zero React/Next/React Native/Expo dependencies).

| Package | Responsibility | Consumers | Forbidden Dependencies |
| :--- | :--- | :--- | :--- |
| `@v4a/shared-types` | Generated Supabase DB types (`database.types.ts`), domain entities, RBAC enums (`AppRole`), `ContentStatus`, `VietnameseAccent` | `apps/web`, `apps/mobile`, `packages/*`, `supabase/functions` | Runtime UI frameworks, SDK clients |
| `@v4a/schemas` | Authoritative **Zod schemas** for all 13+ Activity types (with `schema_version`), CMS form validation, audio metadata validation | `apps/web` (Student + CMS), `apps/mobile`, `supabase/functions` | Framework-specific code |
| `@v4a/content-engine` | Pure domain logic: accent fallback resolver (`north`/`south`), lesson prerequisite checks, activity sequencing, local answer-format normalization, unsupported activity fallback descriptor | `apps/web`, `apps/mobile`, `supabase/functions` | Network calls, DB clients, UI components |
| `@v4a/api-contracts` | Request/Response Zod DTOs for all Edge Functions, unified `ApiErrorResponse` model, error code constants, typed Edge Function invoker helpers | `apps/web`, `apps/mobile`, `supabase/functions` | Direct `service_role` keys |
| `@v4a/ai-contracts` | AI structured output Zod schemas (Tutor explanation, Conversation turn, Role-play turn, Speech feedback), prompt version types, quota types | `apps/web`, `apps/mobile`, `supabase/functions` | Provider SDKs (Gemini/OpenAI stay strictly in Edge Functions) |
| `@v4a/constants` | CEFR-inspired level definitions (`A0`..`C2`), 12 foundational topics, audio limits (`MAX_RECORDING_MS = 120000`, `MAX_AUDIO_BYTES = 10MB`), allowed MIME types, default XP rules | All apps & Edge Functions | Mutable runtime state |
| `@v4a/utils` | Pure utilities: UUID/idempotency key generation helpers, Vietnamese diacritic-safe normalization helpers (for display/search, NOT tone grading), date/streak timezone helpers | All apps & Edge Functions | Platform-specific APIs (Window/NativeModules) |
| `@v4a/config` | Shared ESLint, Prettier, and base `tsconfig.json` profiles | Root & all workspaces | Runtime application code |

---

## 2. Contract Governance Rules

1. **Single Source of Truth:** Neither `apps/web` nor `apps/mobile` may redefine Activity payloads, API DTOs, or DB enums locally.
2. **Schema Evolution:** Modifying an existing activity payload in a breaking way requires incrementing `schema_version` in `@v4a/schemas` while retaining the previous version's parser so existing published lessons and older Android builds do not break.
3. **CI Enforcement:** `pnpm typecheck` and `pnpm test` across `packages/*` must pass before any Web, Mobile, or Edge Function PR can merge.

---

## 3. Supabase Edge Functions (Deno Runtime) Integration Strategy (`F-14`)

Because Supabase Edge Functions execute on the **Deno** runtime rather than Node/`pnpm` module resolution:
1. **Import Map Strategy:** `supabase/functions/deno.json` (created during TASK 003, not in TASK 002.2) will map `@v4a/schemas`, `@v4a/api-contracts`, `@v4a/ai-contracts`, and `@v4a/constants` to relative TypeScript source entry points (`../../packages/<pkg>/src/index.ts`) and map `zod` to a single pinned `npm:zod@<version>` specifier matching root `package.json`.
2. **Compatibility Constraints for Shared Packages Consumed by Deno:**
   - Must use explicit relative `.ts` or bundler-compatible ESM exports with zero Node-only built-ins (`fs`, `path`, `process`, `Buffer`).
   - Zero `react`, `next`, `react-native`, or `expo` imports.
   - CI (`TASK 003+`) must run `deno check` on `supabase/functions/` alongside `pnpm typecheck` to verify cross-runtime compatibility continuously.
