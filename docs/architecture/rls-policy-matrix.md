# Row Level Security (RLS) Policy Matrix & Test Specification — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS03 — Security & RLS  
**Status:** `PROPOSED` (Implementation-ready specification; automated pgTAP/SQL tests mandatory in Sprint 1)  
**Date:** 2026-11-29

---

## 1. RLS Policy Matrix (Every User-Data & Content Table)

**Default Deny Rule:** `ALTER TABLE <schema>.<table> ENABLE ROW LEVEL SECURITY;` and `ALTER TABLE ... FORCE ROW LEVEL SECURITY;` (where applicable) on every table. No policy = access denied.

| Table | `SELECT` Policy | `INSERT` Policy | `UPDATE` Policy | `DELETE` Policy |
| :--- | :--- | :--- | :--- | :--- |
| `public.profiles` | Owner (`id = auth.uid()`), assigned Teacher, `admin`/`super_admin` | Auth trigger only (`service_role`) | Owner (`id = auth.uid()`) on non-privileged columns | `delete-user-data` (`service_role`) |
| `public.user_roles` | Owner (`user_id = auth.uid()`), `admin`/`super_admin` | **`super_admin` / `service_role` only** | **DENY** (delete + insert by `super_admin` only) | **`super_admin` / `service_role` only** |
| `public.user_preferences` | Owner (`user_id = auth.uid()`), `admin` | Owner (`user_id = auth.uid()`) | Owner (`user_id = auth.uid()`) | Owner / `service_role` |
| `public.teacher_assignments` | `teacher_id = auth.uid()`, `student_id = auth.uid()`, `admin`/`super_admin` | `admin`/`super_admin` | `admin`/`super_admin` | `admin`/`super_admin` |
| `content.levels` | Public (`anon`/`authenticated`) | `admin`/`super_admin` | `admin`/`super_admin` | `super_admin` only |
| `content.courses`, `units`, `lessons` | `status = 'published' AND deleted_at IS NULL` for `anon`/`student`; ALL statuses for `content_editor`/`admin`/`super_admin` | `content_editor`/`admin`/`super_admin` (draft only for editor) | `content_editor` (draft/review only); `admin`/`super_admin` (via `publish-content` for publish) | Soft-delete only by `admin`/`super_admin` |
| `content.lesson_activities`, `activity_items`, `vocabulary`, `vocabulary_translations`, `grammar_points`, `dialogues`, `dialogue_lines`, `content_localizations` | Parent lesson/item is `published` for `anon`/`student`; ALL for `content_editor`/`admin`/`super_admin` | `content_editor`/`admin`/`super_admin` | `content_editor`/`admin`/`super_admin` | `admin`/`super_admin` |
| `content.audio_assets`, `media_variants` | Published-linked assets for `anon`/`student`; ALL for staff | `content_editor`/`admin`/`super_admin` | `content_editor`/`admin`/`super_admin` | `admin`/`super_admin` |
| `content.quizzes`, `questions` | Published parent for `authenticated`; ALL for staff | `content_editor`/`admin`/`super_admin` | `content_editor`/`admin`/`super_admin` | `admin`/`super_admin` |
| `content.answer_options` | **Staff only** (`content_editor`/`admin`/`super_admin`). Learners query `v_learner_answer_options` (excludes `is_correct`) | `content_editor`/`admin`/`super_admin` | `content_editor`/`admin`/`super_admin` | `admin`/`super_admin` |
| `learning.enrollments` | Owner (`user_id = auth.uid()`), assigned Teacher, `admin` | Owner (`user_id = auth.uid()`) | Owner (`user_id = auth.uid()`) | Owner / `service_role` |
| `learning.learning_sessions` | Owner, assigned Teacher, `admin` | Owner (`user_id = auth.uid()`) | Owner (`user_id = auth.uid()`) | `service_role` |
| `learning.lesson_progress` | Owner, assigned Teacher, `admin` | Owner (`status = 'in_progress'` only) | **Edge Function / RPC (`service_role`) for `completed`**; Owner only for `last_activity_id` while `in_progress` | `service_role` |
| `learning.activity_attempts` | Owner, assigned Teacher, `admin` | **Edge Function / RPC (`service_role`)** | **DENY** (append-only) | `service_role` (account deletion) |
| `learning.assessment_results` | Owner, assigned Teacher, `admin` | **Edge Function (`submit-assessment`) only** | **DENY** | `service_role` (account deletion) |
| `learning.user_recordings` | **Owner (`user_id = auth.uid()`) only** (+ `admin` with audit if support needed) | Owner (`user_id = auth.uid()`) | Owner (`deleted_at` soft mark) | Owner / `service_role` retention job |
| `learning.user_vocabulary_reviews` | Owner, assigned Teacher | Owner (`user_id = auth.uid()`) | Owner (`user_id = auth.uid()`) | Owner / `service_role` |
| `gamification.xp_transactions` | Owner, assigned Teacher, `admin` | **DENY to client** (`service_role` / `SECURITY DEFINER` RPC only) | **DENY** (immutable ledger) | **DENY** (except account deletion) |
| `gamification.streaks` | Owner, assigned Teacher, `admin` | **DENY to client** (`service_role` / RPC only) | **DENY to client** (`service_role` / RPC only) | `service_role` |
| `gamification.badges` | Public (`active = true`) | `admin`/`super_admin` | `admin`/`super_admin` | `super_admin` |
| `gamification.user_badges` | Owner, assigned Teacher, `admin` | **DENY to client** (`service_role` / RPC only) | **DENY** | `service_role` |
| `gamification.idempotency_keys` | **DENY to client** (`service_role` only) | `service_role` only | `service_role` only | `service_role` TTL cleanup |
| `ai.prompt_templates` | `admin`/`super_admin` only | `admin`/`super_admin` | `admin`/`super_admin` | `super_admin` |
| `ai.ai_sessions`, `ai.ai_messages` | Owner (`user_id = auth.uid()`), `admin` | **Edge Function (`ai-conversation`) only** | Edge Function only | `service_role` (account deletion) |
| `ai.ai_usage_quotas` | Owner (`user_id = auth.uid()`), `admin` | **Edge Function only** | **Edge Function only** | `service_role` |
| `admin.content_versions`, `content_reviews` | `content_editor`, `admin`, `super_admin` | Edge Function (`publish-content`) / `admin` | **DENY** (immutable) | **DENY** |
| `admin.audit_logs` | `admin`, `super_admin` | `service_role` / audit trigger only | **DENY** (immutable) | **DENY** (immutable) |
| `admin.deletion_requests` | Owner (own status), `admin`/`super_admin` | `delete-user-data` Edge Function | `service_role` only | **DENY** |

---

## 2. Automated SQL / RLS Test Specification (`supabase/tests/`)

Turning on RLS is insufficient without repeatable automated verification. The following pgTAP / SQL test cases **must** run in CI on every migration PR:

| Test ID | Scenario | Expected Result |
| :--- | :--- | :--- |
| **RLS-01** | Student A attempts `SELECT` / `UPDATE` on Student B's `profiles`, `user_preferences`, `lesson_progress`, `activity_attempts`, `user_recordings`, `ai_messages` | 0 rows returned; `UPDATE` affects 0 rows / denied |
| **RLS-02** | Student A attempts `INSERT` into `public.user_roles` to grant self `admin` | `ERROR: new row violates row-level security policy` |
| **RLS-03** | Student A attempts `INSERT` into `gamification.xp_transactions` or `UPDATE` on `gamification.streaks` | Denied by RLS / privilege revoked |
| **RLS-04** | Student A attempts `UPDATE learning.lesson_progress SET status = 'completed'` directly via Data API | Denied by RLS `WITH CHECK` |
| **RLS-05** | `anon` or `student` queries `content.lessons` when `status IN ('draft', 'review', 'approved', 'archived')` | 0 rows returned |
| **RLS-06** | `student` attempts `SELECT is_correct FROM content.answer_options` | Permission denied / 0 rows; only `v_learner_answer_options` accessible |
| **RLS-07** | Teacher queries `learning.lesson_progress` for Assigned Student A vs. Unassigned Student B | Returns Student A rows; 0 rows for Student B |
| **RLS-08** | Content Editor attempts to `UPDATE content.lessons SET status = 'published'` directly | Denied; only `admin`/`super_admin` via `publish-content` allowed |
| **RLS-09** | Student A attempts to generate signed URL or download Student B's object in `user-recordings` bucket | `403 Forbidden` / denied by `storage.objects` RLS |
| **RLS-10** | Any non-`super_admin` attempts `DELETE` or `UPDATE` on `admin.audit_logs` | Permission denied |
