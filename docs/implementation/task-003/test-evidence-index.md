# Test & Verification Evidence Index (TASK 003)

**Project:** Vietnamese4all (IVS Academy)  
**Evidence Directory:** `docs/implementation/task-003/evidence/`  
**Date:** 2026-11-30

---

| Evidence File | Scope | Command / Source | Result |
| :--- | :--- | :--- | :---: |
| `evidence/env-baseline.txt` | G0 / Gate C-1 local workstation checks | `node --version`, `pnpm --version`, `nvm list`, `docker info`, `deno`/`supabase` lookup | Node `22.16.0` available; **Docker daemon NOT running (C-1 FAIL)**; Deno NOT FOUND |
| `evidence/track-a-build-typecheck.txt` | Track A build & strict TypeScript check | `pnpm build` & `pnpm typecheck` | **`PASS` (`BUILD_EXIT=0`, `TYPECHECK_EXIT=0`)** |
| `evidence/track-a-lint.txt` | Track A ESLint + package boundary rules | `pnpm lint` | **`PASS` (`LINT_EXIT=0`)** |
| `evidence/track-a-vitest.txt` | Track A unit test suite (all 4 test suites) | `pnpm test` (`vitest run`) | **`PASS` (`4/4` files, `16/16` tests, `TEST_EXIT=0`)** |
| `evidence/a0-sample-lesson.json` | Track C3 A0 draft sample lesson + separated answer keys | Content Agent A0 sample | `DRAFT (UNREVIEWED)` |
| `evidence/a0-schema-validation.txt` | Cross-track A0 JSON vs. `@v4a/schemas` validation | Node ESM script importing `packages/schemas/dist/index.js` | **`PASS` (`10/10` objects valid, `A0_EXIT=0`)** |
| *(Pending C-1)* Migration & pgTAP logs | Track B `0001`–`0009` & `RLS-01`..`RLS-16` | `supabase db reset`, `supabase test db`, `deno check` | **`NOT EXECUTED — BLOCKED AT C-1`** |
