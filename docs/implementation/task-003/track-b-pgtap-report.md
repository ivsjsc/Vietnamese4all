# Track B — pgTAP Security Test Report (`RLS-01`..`RLS-16`) (TASK 003)

**Project:** Vietnamese4all (IVS Academy)  
**Track:** Track B — Gate C-2 (`RLS-01` through `RLS-16`)  
**Status:** **`NOT EXECUTED — BLOCKED AT GATE C-1`**  
**Pass Rate:** `0 / 16 Executed (Blocked by local Docker daemon not running)`  
**Date:** 2026-11-30

---

## 1. Individual RLS Test Status (`RLS-01`..`RLS-16`)

| Test ID | Security Objective | Execution Status | Notes |
| :---: | :--- | :---: | :--- |
| `RLS-01` | Cross-user isolation (`profiles`, `lesson_progress`, `user_recordings`, `ai_messages`) | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-02` | Role self-escalation prevention (`public.user_roles`) | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-03` | Direct XP & streak tampering prevention (`gamification.*`) | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-04` | Direct `lesson_progress.status = 'completed'` prevention | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-05` | Draft/review/archived content leakage prevention | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-06` | `content.answer_options.is_correct` direct select block | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-07` | Teacher assignment scoping (`teacher_assignments`) | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-08` | Editor direct `status = 'published'` block | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-09` | Cross-user `user-recordings` storage download block | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-10` | Immutable `admin.audit_logs` protection | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-11` | Learner-safe answer option access (`F-01`, `security_invoker = true`) | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-12` | `lesson_progress` column-level mutation lock (`F-02`) | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-13` | Internal `SECURITY DEFINER` RPC execution isolation (`F-03`) | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-14` | Owner-only `user-recordings` (blocking assigned Teacher & peer) (`F-06`) | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-15` | `activity_attempts` authorization & idempotency (`F-07`) | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |
| `RLS-16` | Server-side `content.questions.answer_key` confidentiality (`F-08`) | `NOT EXECUTED (C-1 Blocked)` | Requires local Supabase Docker |

**Compliance Declaration:** Zero pgTAP tests have been claimed as passed. Track B remains **BLOCKED** until C-1 is resolved and all 16 tests execute and pass 100% locally.
