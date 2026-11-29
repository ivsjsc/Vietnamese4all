# Infrastructure & Deployment Audit — TASK 002.1

**Project:** Vietnamese4all (IVS Academy)  
**Audit Scope:** `hosting-evaluation.md`, `ADR-0001`..`ADR-0008`, `implementation-blueprint.md`, `dependency-map.md`, `task-003-plan.md`, `technical-discovery.md`  
**Audit Mode:** Independent Read-Only Specification Audit  
**Date:** 2026-11-29

---

## 1. Infrastructure & Readiness Verification

| Area | Status | Audit Assessment |
| :--- | :---: | :--- |
| **Hosting Evaluation (`ADR-0005`)** | `PASS` | `hosting-evaluation.md` objectively evaluates Vercel vs. Cloudflare across 11 criteria, enforces portability guardrails, and explicitly leaves the final vendor **UNDECIDED (`NEEDS APPROVAL`)**. |
| **Dev / Staging / Production Isolation (`ADR-0002`)** | `PASS` | Dedicated Supabase projects per environment with local Docker-based Dev and strict secret separation. |
| **Expo Development Build Workflow (`ADR-0004`)** | `PASS` | Correctly specifies Expo Development Builds (CNG/Prebuild) over Expo Go so native audio & Keystore work cleanly; build distribution (EAS vs. GitHub Actions Gradle) appropriately deferred to DevOps. |
| **Environment Variable Boundaries** | `PASS` | Strict separation: `NEXT_PUBLIC_*` / `EXPO_PUBLIC_*` limited to public URL + anon key; `service_role` and AI/STT keys strictly server-side. |
| **Local-First Development Feasibility** | `FAIL` (`F-11`) | Local workstation check (`technical-discovery.md` §3) confirms `supabase` CLI is **`NOT FOUND`**, `adb` is **`NOT FOUND`**, and local `Node` is **`v24.14.0`** (cutting-edge non-LTS). Track B of TASK 003 (`supabase db reset` & pgTAP tests) cannot run until `supabase` CLI is installed and Docker daemon is verified running. |
| **GitHub CI/CD Dependencies** | `WARN` | Exact IVS GitHub Organization slug and branch protection rules remain `UNKNOWN` (does not block local TASK 003, but blocks remote repo push & CI activation). |

---

## 2. Infrastructure Findings

- **`F-11` (`MEDIUM` — Local Prerequisite for TASK 003 Track B):**
  - **Source:** `docs/implementation/task-003-plan.md` (§2 Track B) vs. `docs/architecture/technical-discovery.md` (§3)
  - **Problem:** TASK 003 Track B requires `supabase db reset` and pgTAP RLS tests, but `supabase` CLI is not installed on the local workstation and Node `v24.14.0` has not been pinned to an LTS version (`.nvmrc`).
  - **Correction:** Install `supabase` CLI (or invoke via pinned `pnpm dlx supabase@<version>`), confirm local Docker Desktop daemon is active, and pin Node LTS (`v22.x` or explicitly verify `v24.14.0` compatibility with `pnpm`/`vitest`/`zod`) before running Track B.
