# TASK 003 — Environment Baseline (`G0`)

**Project:** Vietnamese4all (IVS Academy)  
**Workspace:** `d:\IVS\Apps\Vietnamese4all`  
**Date:** 2026-11-30  
**Evidence:** `docs/implementation/task-003/evidence/env-baseline.txt`

---

## 1. Local Workstation Tooling Matrix

| Tool / Prerequisite | Required by Spec (`F-11`) | Actual State Observed | Gate C-1 Status |
| :--- | :--- | :--- | :---: |
| **Node.js 22 LTS** | `>=22.0.0 <23.0.0` (`.nvmrc`) | Installed at `C:\Users\nbi29\AppData\Local\nvm\v22.16.0` (`v22.16.0`). System default is `v24.14.0`; Track A commands execute under `v22.16.0`. | `PASS` (scoped) / `WARN` (default `v24.14.0`) |
| **pnpm** | Pinned via `packageManager` | `10.28.1` installed and working with Node `v22.16.0`. | `PASS` |
| **Git** | Local version control | `2.49.0.windows.1` installed; workspace not yet initialized (`git init` permitted locally in Track A). | `PASS` |
| **Docker Desktop** | Installed & **Daemon Running** | Installed (`29.8.2`), **BUT daemon is NOT running** (`docker info` fails to connect to `dockerDesktopLinuxEngine`). | **`FAIL (BLOCKER)`** |
| **Supabase CLI** | Pinned devDependency (`pnpm exec supabase`) | Not globally installed; pinned in root `package.json` (`devDependencies`) during Track A so `pnpm exec supabase --version` is verifiable. | `PENDING PIN` |
| **Deno CLI** | Required for `deno check` (`F-14`) | `NOT FOUND` on workstation. | **`FAIL (BLOCKER for deno check)`** |
| **Remote Cloud Targets** | **NONE** (Local-only) | Zero remote Supabase projects, zero GitHub remotes, zero cloud deployments linked. | `PASS` |

---

## 2. Gate C-1 Determination

Because **Docker Desktop daemon is NOT running** (and `deno` is not installed for `deno check`), **Gate C-1 FAILS**.

Per TASK 003 Section B0 & Section 7:
- **Track B (Supabase Local, Migrations `0001`–`0009`, pgTAP `RLS-01`..`RLS-16`) MUST STOP at Gate C-1** — zero database migrations will be created or executed until the Owner starts Docker Desktop (and installs Deno) and re-runs C-1.
- **Track A (Monorepo + 8 Shared Packages + Vitest)** and **Track C (15 UX/UI Flows, Offline AI Benchmark Suite, A0 Sample Content validated against `@v4a/schemas`)** are independent of Docker and proceed immediately.
