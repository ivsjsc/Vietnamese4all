# Track B — Security Implementation Report (TASK 003)

**Project:** Vietnamese4all (IVS Academy)  
**Track:** Track B — Security Controls (`F-01`, `F-02`, `F-03`, `F-06`, `F-08`)  
**Status:** **`BLOCKED AT GATE C-1` (Runtime PostgreSQL Security NOT YET IMPLEMENTED OR TESTED)**  
**Date:** 2026-11-30

---

## 1. Security Status Matrix (Strict Proof Separation)

| Security Control | Track A Shared Contracts | Track B PostgreSQL / RLS Runtime | Status |
| :--- | :---: | :---: | :---: |
| **`F-01` Learner-safe answer options** | Enforced (`.strict()` Zod rejects leaked `is_correct`) | Blocked at C-1 (Docker daemon not running) | `SPEC & CONTRACT READY / DB NOT TESTED` |
| **`F-02` `lesson_progress` column lock** | Enforced via `@v4a/api-contracts` | Blocked at C-1 | `SPEC READY / DB NOT TESTED` |
| **`F-03` Internal RPC isolation (`internal` schema)** | Enforced (`award-xp` absent from `PUBLIC_EDGE_FUNCTIONS`) | Blocked at C-1 | `SPEC & CONTRACT READY / DB NOT TESTED` |
| **`F-06` Owner-only `user-recordings` (120s cap)** | Enforced (`MAX_RECORDING_MS = 120000`, private bucket constant) | Blocked at C-1 | `SPEC & CONTRACT READY / STORAGE NOT TESTED` |
| **`F-08` Server-only `answer_key` separation** | Enforced (`fill_blank` / `sentence_order` reject embedded keys; `gradeServerAnswerKey` tested) | Blocked at C-1 | `SPEC & CONTRACT TESTED / DB NOT TESTED` |
| **Client Secret Hygiene** | `.gitignore` blocks `.env*`; `.env.example` contains placeholders only; zero `service_role` in `packages/*` | N/A | `VERIFIED (Local Repo)` |

---

## 2. Mandatory Gate C-2 Notice
No Web or Android feature implementation (TASK 004+) may bypass Gate C-2. Once Owner resolves C-1 (starts Docker Desktop & installs Deno), Track B must execute migrations `0001`–`0009` and pass 100% of `RLS-01`..`RLS-16` before Wave 3 begins.
