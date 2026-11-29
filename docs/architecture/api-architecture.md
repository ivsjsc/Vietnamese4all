# API Architecture & Contracts — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS08 — API & Shared Packages  
**Status:** `PROPOSED` (Single Source of Truth for Web, Android, and Edge Functions)  
**Date:** 2026-11-29

---

## 1. API Layer Division

1. **Supabase Data API (PostgREST + RLS):** Standard reads (`courses`, `units`, `lessons`, `lesson_activities`, `vocabulary`, `v_learner_answer_options`, own `profiles`, `user_preferences`, `lesson_progress`, `streaks`, `user_badges`) and authorized direct writes (`user_preferences`, `enrollments`, CMS `draft` saves).
2. **Supabase Edge Functions (`/functions/v1/<name>`):** All server-authoritative mutations, grading, XP/streak updates, CMS publishing, AI/Speech calls, and account deletion.
3. **Next.js Server Layer:** Restricted to Web-only SSR/cookie refresh and CMS cache revalidation — **never** exposes business endpoints needed by Android.

---

## 2. Unified API Conventions

- **Authentication:** `Authorization: Bearer <supabase_jwt>` header mandatory on all Edge Functions. Identity is always read from verified `auth.uid()`.
- **Versioning:** Edge Function payloads include `api_version: "1"` (or URL/header version) and Activity payloads carry `schema_version: number`. Breaking changes require a new versioned contract in `packages/api-contracts`.
- **Idempotency:** All mutation Edge Functions (`record-activity-attempt`, `complete-lesson`, `submit-assessment`, `publish-content`) require header `Idempotency-Key: <uuid-v4>`. Replayed requests return the original persisted snapshot (`200 OK`) without re-executing side effects.
- **Pagination (PostgREST & Lists):** Cursor or offset pagination with hard server cap `limit <= 100` (default `20`).
- **Unified Error Contract (`ApiErrorResponse` in `packages/api-contracts`):**
  ```json
  {
    "error": {
      "code": "QUOTA_EXCEEDED",
      "message": "Daily AI Tutor turn limit reached.",
      "details": { "reset_at": "2026-11-30T00:00:00Z" },
      "request_id": "req_01J..."
    }
  }
  ```
  Standard Error Codes: `UNAUTHORIZED`, `FORBIDDEN`, `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `IDEMPOTENCY_CONFLICT`, `RATE_LIMITED`, `QUOTA_EXCEEDED`, `CONSENT_REQUIRED`, `PROVIDER_UNAVAILABLE`, `INTERNAL_ERROR`.

---

## 3. Edge Function Contracts

| Endpoint | Method | Auth / Role | Request Schema (Zod) | Response Schema | Side Effects |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `record-activity-attempt` (`F-07`) | `POST` | `student`+ | `{ lesson_id, activity_id, schema_version, response_payload, duration_ms?, recording_id? }` + `Idempotency-Key` | `{ attempt_id, attempt_number, is_correct?, score, xp_awarded, streak }` | Verifies JWT, checks parent lesson `status = 'published'`, validates `response_payload` & `schema_version` against `@v4a/schemas`, invokes `internal.record_activity_attempt_tx` (append-only `activity_attempts`, idempotent replay returns cached snapshot, triggers speaking XP via internal RPC if eligible). Rejects unauthorized/unpublished lessons (`403`/`404`) and invalid payloads (`400 VALIDATION_ERROR`). |
| `complete-lesson` | `POST` | `student`+ | `{ lesson_id, lesson_version, session_id?, completed_activity_ids[] }` + `Idempotency-Key` | `{ lesson_progress, xp_awarded, streak, newly_unlocked_badges[] }` | Verifies required activities completed → invokes `internal.complete_lesson_tx` updating `lesson_progress`, `xp_transactions`, `streaks`, `user_badges`. |
| `submit-assessment` | `POST` | `student`+ | `{ quiz_id, answers: [{ question_id, selected_option_ids[] \| text_answer \| ordered_tokens[] }] }` + `Idempotency-Key` | `{ assessment_result_id, score_pct, passed, graded_items[], xp_awarded }` | Grades strictly server-side against `content.answer_options.is_correct` and `content.questions.answer_key` (`F-08`) → invokes `internal.submit_assessment_tx` → awards XP via `internal.award_xp_tx` if passed. |
| *(Internal Only — Not an HTTP Endpoint)* `internal.award_xp_tx` (`F-03`, `F-07`) | Internal SQL RPC | **`service_role` only** (`REVOKE EXECUTE FROM PUBLIC, anon, authenticated`) | Called exclusively by `complete-lesson`, `submit-assessment`, `record-activity-attempt` | `{ xp_transaction_id, amount, total_xp, streak }` | Never exposed to students as a public endpoint; validates verified server event + idempotency key → appends `gamification.xp_transactions`. |
| `publish-content` | `POST` | `admin` / `super_admin` | `{ entity_type, entity_id, target_status, change_summary, rollback_to_version? }` + `Idempotency-Key` | `{ entity_id, status, current_version, published_at }` | Validates Zod schemas & audio licenses, enforces `approved_by != created_by`, writes `content_versions` & `audit_logs`. |
| `ai-conversation` | `POST` | `student`+ | `{ session_id?, lesson_id?, use_case, user_message, preferred_accent }` | `{ session_id, assistant_message, structured_feedback, quota_remaining }` | Verifies quota → calls Provider Adapter → normalizes structured JSON → persists `ai_messages` & updates `ai_usage_quotas`. |
| `speech-feedback` | `POST` | `student`+ | `{ recording_id, expected_text_vi?, accent }` | `{ recording_id, transcript, confidence, guidance_notes_en, quota_remaining }` | Verifies `ai_recording_consent = true` & ownership → fetches via 120s signed URL → calls STT Provider Adapter → saves transcript. |
| `delete-user-data` | `POST` | `student`+ | `{ mode: "recording" \| "account", recording_id?, confirmation_phrase? }` | `{ deletion_request_id, status }` | Purges private Storage objects + DB records + logs anonymized audit entry. |
| `send-notification` | `POST` | Internal / `admin` | `{ user_ids[], template_code, payload }` | `{ queued_count }` | Should-have notification dispatcher (post-core MVP). |
