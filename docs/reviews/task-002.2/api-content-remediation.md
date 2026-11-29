# API & Content Engine Remediation Summary — TASK 002.2

**Project:** Vietnamese4all (IVS Academy)  
**Findings Covered:** `F-07`, `F-08` (plus `F-05` recording duration alignment)  
**Date:** 2026-11-29

---

## 1. Activity Attempt Recording API (`F-07`)

Added dedicated Edge Function **`POST /functions/v1/record-activity-attempt`** across `api-architecture.md`, `system-architecture.md`, `c4-diagrams.md`, `rls-policy-matrix.md`, `security-architecture.md`, `activity-engine.md`, and `gamification.md`:
- **Auth & Authorization:** Mandatory `Authorization: Bearer <jwt>` (`student+`); resolves `auth.uid()` server-side; verifies target `lesson_id` has `status = 'published'` and `activity_id` belongs to that lesson (rejects unauthorized/draft lessons with `403 FORBIDDEN` / `404 NOT_FOUND`).
- **Input & Version Validation:** Validates `{ lesson_id, activity_id, schema_version, response_payload, duration_ms?, recording_id? }` against `@v4a/schemas` (returns `400 VALIDATION_ERROR` on invalid/unsupported `schema_version`).
- **Idempotency & Persistence:** Requires `Idempotency-Key: <uuid-v4>`; invokes `internal.record_activity_attempt_tx` (append-only `learning.activity_attempts`); replays return cached snapshot (`200 OK`) with zero duplicate rows or duplicate XP.
- **XP Interaction & Removal of Public `award-xp`:** Removed `award-xp` as a student-callable HTTP endpoint. XP awarding occurs exclusively via internal `internal.award_xp_tx` (`service_role` only, `REVOKE EXECUTE FROM PUBLIC, anon, authenticated`) called atomically by `complete-lesson`, `submit-assessment`, and `record-activity-attempt` (for first-time speaking practice XP).

---

## 2. Server-Side Answer Key Separation (`F-08`)

Established strict three-way data separation in `database-architecture.md`, `database-erd.md`, `rls-policy-matrix.md`, `activity-engine.md`, and `api-architecture.md`:
1. **Learner-Visible Activity Content (`content.lesson_activities.payload`):** Prompts, templates, shuffled tokens (`shuffled_tokens_vi[]`), audio IDs, UI hints only — **zero answer keys embedded**.
2. **Server-Only Answer Keys (`content.answer_options.is_correct` & `content.questions.answer_key jsonb`):** Excluded from learner column-level `GRANT SELECT` (`RLS-11`, `RLS-16`).
   - `fill_blank`: `{ blanks: [{ index, accepted_variants: [{ text_vi, accent?: 'north' | 'south' | 'neutral' }] }] }`
   - `sentence_order`: `{ accepted_sequences: string[][] }`
   - Comparison rules: trim, collapse spaces, case-fold, **strictly preserve Vietnamese diacritics/tones**.
3. **Server-Generated Scoring Results (`learning.assessment_results` & `learning.activity_attempts`):** Computed strictly server-side by `submit-assessment` / `record-activity-attempt`.

---

## 3. Recording Duration Canonicalization (`F-05`)

Aligned `system-architecture.md` §3.2 from `60s max` to the canonical **`120s` (`120000 ms`)** hard ceiling (`MAX_RECORDING_MS = 120000`), matching `database-architecture.md`, `security-architecture.md`, `shared-packages.md`, `user-flows.md`, and `speech-architecture.md`. Explicitly distinguished recording duration (`120s`) from upload size (`10 MB`) and provider timeout (`12s`), while allowing shorter per-activity `max_duration_ms <= 120000`.
