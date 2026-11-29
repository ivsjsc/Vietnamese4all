# AI & Infrastructure Remediation Summary — TASK 002.2

**Project:** Vietnamese4all (IVS Academy)  
**Findings Covered:** `F-10`, `F-11`, `F-14` (plus `F-13` governance labels)  
**Date:** 2026-11-29

---

## 1. Atomic AI Quota Reservation (`F-10`)

Updated `docs/ai/ai-architecture.md` §3, `database-architecture.md` §1/§6, and `authentication-rbac.md` §4 with an atomic reservation protocol preventing concurrent burst quota bypass without locking to any provider:
1. **Reserve (Pre-Call):** Invoke `internal.reserve_ai_quota_tx` (`service_role` only) performing atomic `INSERT ... ON CONFLICT DO UPDATE ... WHERE turns_used + delta <= max_turns RETURNING ...`. Reject immediately with `429 QUOTA_EXCEEDED` if 0 rows returned.
2. **Commit (Success):** Persist `tokens_in`, `tokens_out`, `latency_ms`, `estimated_cost_usd` in `ai.ai_messages` and increment `tokens_used` in `ai.ai_usage_quotas`.
3. **Release / Refund (Provider `5xx` or Timeout):** Invoke `internal.release_ai_quota_tx` so learners are never penalized for upstream provider outages.
4. **Idempotency:** Retries with the same `Idempotency-Key` return the cached assistant turn without double-charging quota.

---

## 2. Local Development Prerequisites (`F-11`)

Updated `docs/architecture/architecture-baseline.md` §6 and `docs/implementation/task-003-plan.md` §2 (Track B):
- **Node.js Baseline:** Standardize on **Node.js 22 LTS** (`>=22.0.0 <23.0.0`, pinned in `.nvmrc` and `package.json#engines` during TASK 003) instead of non-LTS `v24.14.0`.
- **Package Manager:** `pnpm` pinned via `packageManager` field (Corepack).
- **Reproducible Supabase CLI:** Pin exact Supabase CLI version as a root devDependency invoked via `pnpm exec supabase` (or pinned `pnpm dlx supabase@<version>`) alongside local Docker Desktop daemon.
- *No tools were installed and no local environment changes were made during TASK 002.2.*

---

## 3. Deno / Shared Packages Integration (`F-14`)

Updated `docs/architecture/shared-packages.md` §3 and `docs/implementation/task-003-plan.md` §2:
- Supabase Edge Functions will use `supabase/functions/deno.json` import maps (created in TASK 003) mapping `@v4a/schemas`, `@v4a/api-contracts`, `@v4a/ai-contracts`, and `@v4a/constants` to relative TS sources (`../../packages/<pkg>/src/index.ts`) and `zod` to a single pinned `npm:zod@<version>` matching root `package.json`.
- Shared packages consumed by Deno must contain zero Node-only built-ins (`fs`, `path`, `process`, `Buffer`) and zero UI framework imports; verified in CI via `deno check` alongside `pnpm typecheck`.

---

## 4. Document Status Label Alignment (`F-13`)

Standardized headers on `architecture-baseline.md`, `system-architecture.md`, `c4-diagrams.md`, and `dependency-map.md` from `APPROVED` to `PROPOSED (Pending TASK 002.3 Verification Sign-Off)` and documented the canonical status vocabulary in `architecture-baseline.md` §7.
