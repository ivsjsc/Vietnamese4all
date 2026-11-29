# TASK 003 Approval Checklist — Vietnamese4all

**Project:** Vietnamese4all (IVS Academy)  
**Predecessor:** TASK 002.1 Independent Architecture Review  
**Current Gate Status:** **`BLOCKED — CRITICAL ISSUES FOUND`**  
**Date:** 2026-11-29

---

## 1. Mandatory Pre-TASK 003 Spec Corrections (Must Check Off Before Starting TASK 003)

- [ ] **`[CRITICAL] F-02`:** Patch `rls-policy-matrix.md` to revoke table-wide `UPDATE` on `learning.lesson_progress` for `authenticated` and enforce column-level `GRANT UPDATE (last_activity_id)` or a dedicated `update_last_activity` RPC; add `RLS-12`.
- [ ] **`[CRITICAL] F-03`:** Patch `database-architecture.md`, `authentication-rbac.md`, and `rls-policy-matrix.md` to mandate `REVOKE EXECUTE FROM PUBLIC, anon, authenticated; GRANT EXECUTE TO service_role;` + `SET search_path = ''` on all internal `SECURITY DEFINER` mutation RPCs; add `RLS-13`.
- [ ] **`[HIGH] F-01`:** Patch `database-architecture.md` and `rls-policy-matrix.md` to finalize column-level `GRANT SELECT` (or explicit `published`-filtered view with zero table grants) for `content.answer_options` / `v_learner_answer_options`; add `RLS-11`.
- [ ] **`[HIGH] F-04`:** Patch `database-architecture.md` to add missing FKs (`user_recordings.activity_id`, `activity_attempts.lesson_id`) and publish the complete `ON DELETE` policy matrix for all FKs (including staff authorship columns).
- [ ] **`[HIGH] F-06`:** Patch `security-architecture.md` §2 so `user-recordings` read access is strictly **Owner-only** in MVP (matching `rls-policy-matrix.md` and `authentication-rbac.md`).
- [ ] **`[HIGH] F-07`:** Patch `api-architecture.md` §3 to add `record-activity-attempt` (`POST`, `student+`, `Idempotency-Key`) and remove public `student+` exposure of `award-xp` (internal RPC only).
- [ ] **`[HIGH] F-08`:** Patch `database-architecture.md` and `activity-engine.md` to store `fill_blank` / `sentence_order` answer keys server-side (`content.questions.answer_key jsonb`, excluded from learner views) and prohibit answer keys in `lesson_activities.payload`.
- [ ] **`[MEDIUM] F-05` & `F-09`:** Align `system-architecture.md` §3.2 recording limit to `120s` (`120000 ms`) and specify partial unique indexes `WHERE deleted_at IS NULL` on `content.courses` & `content.lessons`.
- [ ] **`[SECURITY TESTS]`:** Add `RLS-11` through `RLS-16` to `rls-policy-matrix.md` and `task-003-plan.md` acceptance criteria.

---

## 2. Local Environment Prerequisites (Before TASK 003 Track B)

- [ ] **`[MEDIUM] F-11`:** Install `supabase` CLI locally (or verify `pnpm dlx supabase --version`) and confirm Docker daemon is running.
- [ ] Pin Node LTS version in `.nvmrc` / `package.json#engines` (or verify `Node v24.14.0` compatibility with `pnpm`, `vitest`, `zod`, and Supabase CLI).

---

## 3. Non-Blocking External Decisions (Tracked for Later Waves — Do Not Block Local TASK 003)

- [ ] Final Next.js Hosting Vendor (`ADR-0005`: Vercel vs. Cloudflare) — *required before Wave 3 Staging Web deploy*.
- [ ] Domain / Subdomain & IVS GitHub Org slug — *required before remote CI/CD & Staging OAuth*.
- [ ] Recording & AI message retention TTL confirmation (`90 days` / `180 days` proposed) — *required before Wave 5 retention cron*.
- [ ] Gemini vs. OpenAI benchmark completion & sign-off (`ADR-0007`) — *required before Wave 5 AI integration*.

---

## 4. Owner Authorization Sign-Off

- [ ] Product Owner approves **TASK 002.2 (Spec Remediation Patch)** to close `F-01`..`F-13`.
- [ ] Product Owner explicitly authorizes **TASK 003** execution after checklist Section 1 is complete.
