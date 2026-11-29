# Database Architecture — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS02 — Database Architecture  
**Status:** `PROPOSED` (Implementation-ready specification; no Supabase resources created or migrations executed in TASK 002)  
**Date:** 2026-11-29

---

## 1. Schema Partitioning & Exposure Strategy

PostgreSQL tables are partitioned across **6 logical schemas** serving **10 business domains**. Only explicitly authorized schemas/objects are exposed via Supabase PostgREST Data API (`db_extra_search_path` / API schema settings).

| PostgreSQL Schema | Business Domains Owned | PostgREST Exposure | Access Pattern |
| :--- | :--- | :--- | :--- |
| `public` | 1. Identity & Access | Exposed (RLS mandatory) | User profile, preferences, role lookup views |
| `content` | 2. Curriculum, 3. Learning Content, 4. Media & Audio, 5. Assessment | Exposed (RLS mandatory; `answer_options.is_correct` excluded from learner views) | Published reads for learners; draft/review writes for editors/admins |
| `learning` | 6. Learning Progress | Exposed for reads & safe inserts; completion/grading via Edge Functions/RPC | Strict `user_id = auth.uid()` isolation |
| `gamification` | 7. Gamification | Read-only via Data API; writes strictly via `SECURITY DEFINER` RPC / Edge Functions | Server-authoritative XP, streaks, badges |
| `ai` | 8. AI Tutor | Read-only own sessions/messages; writes strictly via Edge Functions | Quota-enforced, server-managed |
| `admin` | 9. CMS & Administration, 10. Audit & Operations | **Not exposed to `anon`/`student`**; accessed by `admin`/`super_admin` via RLS or Edge Functions | Immutable version snapshots, audit trails, deletion jobs |
| `internal` | Server-Only Transactional Mutation RPCs (`F-03`) | **NEVER exposed via PostgREST** (`db_schemas` excludes `internal`) | `SECURITY DEFINER` RPCs (`complete_lesson_tx`, `submit_assessment_tx`, `record_activity_attempt_tx`, `award_xp_tx`, `reserve_ai_quota_tx`, `release_ai_quota_tx`); `REVOKE ALL FROM PUBLIC, anon, authenticated; GRANT EXECUTE TO service_role;` |

---

## 2. Global Database Conventions

- **Primary Keys:** `uuid` (`gen_random_uuid()`), never auto-incrementing integers exposed in public URLs (prevents enumeration).
- **Timestamps:** `timestamptz NOT NULL DEFAULT now()` for `created_at` and `updated_at` (maintained via `set_updated_at()` trigger).
- **No Binary Blobs:** Audio/image binaries are never stored in PostgreSQL; only metadata and `storage_path` references to Supabase Storage.
- **No Client-Trusted Identity:** All server mutations resolve `auth.uid()` from verified JWT; `user_id` columns reference `auth.users(id)`.
- **Idempotency:** Critical write paths (`record-activity-attempt`, `complete-lesson`, `submit-assessment`, `internal.award_xp_tx`) enforce unique `(user_id, idempotency_key)` constraints.
- **Content Lifecycle Enum:** `content_status` = `'draft' | 'review' | 'approved' | 'published' | 'archived'`.
- **Accent Enum:** `vietnamese_accent` = `'north' | 'south' | 'neutral'`.

---

## 3. Complete Table Definitions Across 10 Domains

### Domain 1: Identity & Access (`public`)
| Table | Primary Key | Key Columns & Constraints | Foreign Keys | Ownership & Write Authority |
| :--- | :--- | :--- | :--- | :--- |
| `public.profiles` | `id uuid` | `display_name text`, `avatar_path text`, `native_locale text DEFAULT 'en'`, `onboarding_completed boolean DEFAULT false`, `deleted_at timestamptz` | `id → auth.users(id) ON DELETE CASCADE` | Owner reads/updates own non-privileged fields |
| `public.user_roles` | `id uuid` | `user_id uuid NOT NULL`, `role app_role NOT NULL` (`student`, `teacher`, `content_editor`, `admin`, `super_admin`), `granted_by uuid`, `UNIQUE(user_id, role)` | `user_id → public.profiles(id)`, `granted_by → public.profiles(id)` | **Backend/Super Admin only**; never client-writable |
| `public.user_preferences` | `user_id uuid` | `ui_locale text NOT NULL DEFAULT 'en'`, `preferred_accent vietnamese_accent NOT NULL DEFAULT 'north'`, `daily_goal_minutes int CHECK (daily_goal_minutes BETWEEN 5 AND 120)`, `audio_speed numeric(3,2) DEFAULT 1.00`, `ai_recording_consent boolean DEFAULT false`, `consent_updated_at timestamptz` | `user_id → public.profiles(id) ON DELETE CASCADE` | Owner reads/updates own preferences |
| `public.teacher_assignments` | `id uuid` | `teacher_id uuid NOT NULL`, `student_id uuid NOT NULL`, `cohort_name text`, `active boolean DEFAULT true`, `UNIQUE(teacher_id, student_id)` | `teacher_id → public.profiles(id)`, `student_id → public.profiles(id)` | Admin-managed; scopes Teacher RLS visibility |

### Domain 2: Curriculum (`content`)
| Table | Primary Key | Key Columns & Constraints | Foreign Keys | Ownership & Write Authority |
| :--- | :--- | :--- | :--- | :--- |
| `content.levels` | `id uuid` | `code text UNIQUE NOT NULL` (`A0`..`C2`), `sort_order int UNIQUE NOT NULL`, `title_en text NOT NULL`, `description_en text`, `is_pilot_enabled boolean DEFAULT false` | — | Admin / Content Editor |
| `content.courses` | `id uuid` | `slug text NOT NULL` *(partial unique `WHERE deleted_at IS NULL` — `F-09`)*, `level_id uuid NOT NULL`, `topic_number int`, `title_en text NOT NULL`, `title_vi text`, `status content_status NOT NULL DEFAULT 'draft'`, `current_version int DEFAULT 1`, `published_at timestamptz`, `created_by uuid`, `approved_by uuid`, `deleted_at timestamptz` | `level_id → content.levels(id) ON DELETE RESTRICT`, `created_by/approved_by → public.profiles(id) ON DELETE SET NULL` | Content Editor (draft/review), Admin (publish) |
| `content.units` | `id uuid` | `course_id uuid NOT NULL`, `sort_order int NOT NULL`, `title_en text NOT NULL`, `title_vi text`, `status content_status NOT NULL DEFAULT 'draft'`, `UNIQUE(course_id, sort_order)` | `course_id → content.courses(id) ON DELETE RESTRICT` | Content Editor / Admin |
| `content.lessons` | `id uuid` | `unit_id uuid NOT NULL`, `slug text NOT NULL` *(partial unique `WHERE deleted_at IS NULL`)*, `sort_order int NOT NULL` *(partial unique `(unit_id, sort_order) WHERE deleted_at IS NULL` — `F-09`)*, `title_en text NOT NULL`, `title_vi text`, `learning_objectives jsonb NOT NULL`, `estimated_minutes int CHECK (estimated_minutes > 0)`, `status content_status NOT NULL DEFAULT 'draft'`, `current_version int NOT NULL DEFAULT 1`, `published_at timestamptz`, `created_by uuid`, `approved_by uuid`, `deleted_at timestamptz` | `unit_id → content.units(id) ON DELETE RESTRICT`, `created_by/approved_by → public.profiles(id) ON DELETE SET NULL` | Content Editor (draft/review), Admin (publish; `approved_by != created_by`) |

### Domain 3: Learning Content (`content`)
| Table | Primary Key | Key Columns & Constraints | Foreign Keys | Ownership & Write Authority |
| :--- | :--- | :--- | :--- | :--- |
| `content.lesson_activities` | `id uuid` | `lesson_id uuid NOT NULL`, `sort_order int NOT NULL`, `activity_type text NOT NULL`, `schema_version int NOT NULL DEFAULT 1`, `payload jsonb NOT NULL`, `is_required boolean DEFAULT true`, `UNIQUE(lesson_id, sort_order)` | `lesson_id → content.lessons(id) ON DELETE CASCADE` | Validated by Zod before save/publish |
| `content.activity_items` | `id uuid` | `activity_id uuid NOT NULL`, `sort_order int NOT NULL`, `item_type text NOT NULL`, `reference_id uuid`, `payload jsonb NOT NULL` | `activity_id → content.lesson_activities(id) ON DELETE CASCADE` | Normalized sub-items for indexing & search |
| `content.vocabulary` | `id uuid` | `term_vi text NOT NULL`, `term_south_vi text`, `phonetic_north text`, `phonetic_south text`, `part_of_speech text`, `level_id uuid`, `usage_notes_en text`, `regional_notes_en text`, `status content_status DEFAULT 'draft'` | `level_id → content.levels(id)` | Content Editor / Admin |
| `content.vocabulary_translations` | `id uuid` | `vocabulary_id uuid NOT NULL`, `locale_code text NOT NULL DEFAULT 'en'`, `meaning text NOT NULL`, `example_vi text`, `example_translation text`, `UNIQUE(vocabulary_id, locale_code)` | `vocabulary_id → content.vocabulary(id) ON DELETE CASCADE` | i18n-ready translation table |
| `content.grammar_points` | `id uuid` | `lesson_id uuid`, `code text UNIQUE NOT NULL`, `pattern_vi text NOT NULL`, `explanation_en text NOT NULL`, `regional_variation_notes text`, `examples jsonb NOT NULL` | `lesson_id → content.lessons(id) ON DELETE SET NULL` | Content Editor / Admin |
| `content.dialogues` | `id uuid` | `lesson_id uuid NOT NULL`, `title_en text NOT NULL`, `context_en text`, `cultural_notes_en text`, `characters jsonb NOT NULL` | `lesson_id → content.lessons(id) ON DELETE CASCADE` | Supports Dialogue, Voice Acting, Role-play |
| `content.dialogue_lines` | `id uuid` | `dialogue_id uuid NOT NULL`, `line_order int NOT NULL`, `character_key text NOT NULL`, `text_vi_north text NOT NULL`, `text_vi_south text`, `translation_en text NOT NULL`, `audio_north_id uuid`, `audio_south_id uuid`, `UNIQUE(dialogue_id, line_order)` | `dialogue_id → content.dialogues(id) ON DELETE CASCADE`, `audio_*_id → content.audio_assets(id)` | Line-level North/South audio mapping |
| `content.content_localizations` | `id uuid` | `entity_type text NOT NULL`, `entity_id uuid NOT NULL`, `locale_code text NOT NULL`, `fields jsonb NOT NULL`, `UNIQUE(entity_type, entity_id, locale_code)` | Logical polymorphic ref | Enables post-MVP UI/explanation locales |

### Domain 4: Media & Audio (`content`)
| Table | Primary Key | Key Columns & Constraints | Foreign Keys | Ownership & Write Authority |
| :--- | :--- | :--- | :--- | :--- |
| `content.audio_assets` | `id uuid` | `language_code text NOT NULL DEFAULT 'vi'`, `accent vietnamese_accent NOT NULL`, `speaker_id text NOT NULL`, `duration_ms int NOT NULL CHECK (duration_ms > 0)`, `mime_type text NOT NULL`, `transcript text NOT NULL`, `recording_source text NOT NULL`, `license_type text NOT NULL`, `version int NOT NULL DEFAULT 1`, `storage_bucket text NOT NULL`, `storage_path text UNIQUE NOT NULL`, `uploaded_by uuid` | `uploaded_by → public.profiles(id) ON DELETE SET NULL` | Mandatory 10 Blueprint metadata fields; license verified before publish |
| `content.media_variants` | `id uuid` | `asset_type text NOT NULL` (`image`, `audio_derivative`), `parent_entity_type text`, `parent_entity_id uuid`, `storage_bucket text NOT NULL`, `storage_path text UNIQUE NOT NULL`, `mime_type text NOT NULL`, `width int`, `height int`, `size_bytes bigint NOT NULL` | — | Visual flashcards & course media |

### Domain 5: Assessment (`content`)
| Table | Primary Key | Key Columns & Constraints | Foreign Keys | Ownership & Write Authority |
| :--- | :--- | :--- | :--- | :--- |
| `content.quizzes` | `id uuid` | `lesson_id uuid`, `quiz_type text NOT NULL` (`placement`, `lesson_quiz`, `unit_review`), `passing_score_pct int NOT NULL DEFAULT 70 CHECK (passing_score_pct BETWEEN 1 AND 100)`, `status content_status NOT NULL DEFAULT 'draft'` | `lesson_id → content.lessons(id) ON DELETE CASCADE` | Content Editor / Admin |
| `content.questions` | `id uuid` | `quiz_id uuid NOT NULL`, `sort_order int NOT NULL`, `question_type text NOT NULL`, `prompt_en text`, `prompt_vi text`, `audio_north_id uuid`, `audio_south_id uuid`, `points int NOT NULL DEFAULT 10`, `explanation_en text`, **`answer_key jsonb`** *(server-only for `fill_blank` multi-blank North/South variants & `sentence_order` canonical token arrays — `F-08`)*, `UNIQUE(quiz_id, sort_order)` | `quiz_id → content.quizzes(id) ON DELETE CASCADE`, `audio_*_id → content.audio_assets(id) ON DELETE SET NULL` | **`answer_key` excluded from learner column `GRANT SELECT`**; graded strictly server-side |
| `content.answer_options` | `id uuid` | `question_id uuid NOT NULL`, `sort_order int NOT NULL`, `label_text text NOT NULL`, `is_correct boolean NOT NULL DEFAULT false`, `match_key text` | `question_id → content.questions(id) ON DELETE CASCADE` | **`is_correct` excluded via column-level `GRANT SELECT (id, question_id, sort_order, label_text, match_key)` + `published` RLS (`F-01`)**; convenience view `v_learner_answer_options` uses `WITH (security_invoker = true)` |

### Domain 6: Learning Progress (`learning`)
| Table | Primary Key | Key Columns & Constraints | Foreign Keys | Ownership & Write Authority |
| :--- | :--- | :--- | :--- | :--- |
| `learning.enrollments` | `id uuid` | `user_id uuid NOT NULL`, `course_id uuid NOT NULL`, `enrolled_at timestamptz DEFAULT now()`, `status text DEFAULT 'active'`, `UNIQUE(user_id, course_id)` | `user_id → public.profiles(id) ON DELETE CASCADE`, `course_id → content.courses(id) ON DELETE RESTRICT` | Learner creates own enrollment |
| `learning.learning_sessions` | `id uuid` | `user_id uuid NOT NULL`, `platform text NOT NULL` (`web`, `android`), `started_at timestamptz NOT NULL DEFAULT now()`, `ended_at timestamptz`, `duration_seconds int` | `user_id → public.profiles(id) ON DELETE CASCADE` | Learner own sessions |
| `learning.lesson_progress` | `id uuid` | `user_id uuid NOT NULL`, `lesson_id uuid NOT NULL`, `lesson_version int NOT NULL`, `status text NOT NULL DEFAULT 'in_progress'` (`not_started`, `in_progress`, `completed`), `score_pct int`, `completed_at timestamptz`, `last_activity_id uuid`, `UNIQUE(user_id, lesson_id)` | `user_id → public.profiles(id) ON DELETE CASCADE`, `lesson_id → content.lessons(id) ON DELETE RESTRICT`, `last_activity_id → content.lesson_activities(id) ON DELETE SET NULL` | **Column-level `GRANT UPDATE (last_activity_id)` only for `authenticated` (`F-02`)**; `status`, `score_pct`, `completed_at`, `lesson_version` strictly via `internal.complete_lesson_tx` |
| `learning.activity_attempts` | `id uuid` | `user_id uuid NOT NULL`, `lesson_id uuid NOT NULL`, `activity_id uuid NOT NULL`, `attempt_number int NOT NULL DEFAULT 1`, `response_payload jsonb NOT NULL`, `is_correct boolean`, `score int DEFAULT 0`, `duration_ms int`, `idempotency_key uuid NOT NULL`, `UNIQUE(user_id, idempotency_key)` | `user_id → public.profiles(id) ON DELETE CASCADE`, `lesson_id → content.lessons(id) ON DELETE RESTRICT` (`F-04`), `activity_id → content.lesson_activities(id) ON DELETE RESTRICT` | Append-only via `record-activity-attempt` / `submit-assessment` Edge Functions (`F-07`) |
| `learning.assessment_results` | `id uuid` | `user_id uuid NOT NULL`, `quiz_id uuid NOT NULL`, `score_pct int NOT NULL`, `passed boolean NOT NULL`, `graded_answers jsonb NOT NULL`, `idempotency_key uuid NOT NULL`, `UNIQUE(user_id, idempotency_key)` | `user_id → public.profiles(id) ON DELETE CASCADE`, `quiz_id → content.quizzes(id) ON DELETE RESTRICT` | **Server-authoritative only (`submit-assessment`)** |
| `learning.user_recordings` | `id uuid` | `user_id uuid NOT NULL`, `lesson_id uuid`, `activity_id uuid`, `storage_path text UNIQUE NOT NULL`, `mime_type text NOT NULL`, `duration_ms int NOT NULL CHECK (duration_ms BETWEEN 500 AND 120000)`, `size_bytes bigint NOT NULL CHECK (size_bytes <= 10485760)`, `transcript_text text`, `expires_at timestamptz NOT NULL`, `deleted_at timestamptz` | `user_id → public.profiles(id) ON DELETE CASCADE`, `lesson_id → content.lessons(id) ON DELETE SET NULL`, `activity_id → content.lesson_activities(id) ON DELETE SET NULL` (`F-04`) | Private bucket `user-recordings`; **Owner-only RLS (`F-06`)** |
| `learning.user_vocabulary_reviews` | `id uuid` | `user_id uuid NOT NULL`, `vocabulary_id uuid NOT NULL`, `ease_factor numeric(4,2) DEFAULT 2.50`, `interval_days int DEFAULT 1`, `next_review_at timestamptz NOT NULL`, `repetitions int DEFAULT 0`, `UNIQUE(user_id, vocabulary_id)` | `user_id → public.profiles(id) ON DELETE CASCADE`, `vocabulary_id → content.vocabulary(id) ON DELETE CASCADE` | Supports Should-have Spaced Repetition |

### Domain 7: Gamification (`gamification`)
| Table | Primary Key | Key Columns & Constraints | Foreign Keys | Ownership & Write Authority |
| :--- | :--- | :--- | :--- | :--- |
| `gamification.xp_transactions` | `id uuid` | `user_id uuid NOT NULL`, `source_type text NOT NULL` (`lesson_complete`, `quiz_pass`, `speaking_practice`, `streak_bonus`), `source_id uuid`, `amount int NOT NULL CHECK (amount BETWEEN 1 AND 500)`, `idempotency_key uuid NOT NULL`, `UNIQUE(user_id, idempotency_key)` | `user_id → public.profiles(id)` | **Immutable append-only ledger; server-only writes** |
| `gamification.streaks` | `user_id uuid` | `current_streak int NOT NULL DEFAULT 0`, `longest_streak int NOT NULL DEFAULT 0`, `last_activity_date date`, `timezone text NOT NULL DEFAULT 'UTC'` | `user_id → public.profiles(id) ON DELETE CASCADE` | **Server-only writes** |
| `gamification.badges` | `id uuid` | `code text UNIQUE NOT NULL`, `title_en text NOT NULL`, `description_en text NOT NULL`, `icon_path text`, `criteria jsonb NOT NULL`, `active boolean DEFAULT true` | — | Admin-managed |
| `gamification.user_badges` | `id uuid` | `user_id uuid NOT NULL`, `badge_id uuid NOT NULL`, `awarded_at timestamptz NOT NULL DEFAULT now()`, `UNIQUE(user_id, badge_id)` | `user_id → public.profiles(id)`, `badge_id → gamification.badges(id)` | **Server-only writes** |
| `gamification.idempotency_keys` | `id uuid` | `user_id uuid NOT NULL`, `operation text NOT NULL`, `idempotency_key uuid NOT NULL`, `response_snapshot jsonb`, `created_at timestamptz DEFAULT now()`, `UNIQUE(user_id, operation, idempotency_key)` | `user_id → public.profiles(id)` | Deduplicates retries across Edge Functions |

### Domain 8: AI Tutor (`ai`)
| Table | Primary Key | Key Columns & Constraints | Foreign Keys | Ownership & Write Authority |
| :--- | :--- | :--- | :--- | :--- |
| `ai.prompt_templates` | `id uuid` | `use_case text NOT NULL`, `version text NOT NULL`, `system_prompt text NOT NULL`, `schema_version int NOT NULL`, `is_active boolean DEFAULT false`, `UNIQUE(use_case, version)` | — | Admin / AI Engineering only |
| `ai.ai_sessions` | `id uuid` | `user_id uuid NOT NULL`, `lesson_id uuid`, `use_case text NOT NULL` (`tutor`, `conversation`, `role_play`), `level_code text NOT NULL`, `accent vietnamese_accent NOT NULL DEFAULT 'north'`, `provider text NOT NULL`, `model text NOT NULL`, `prompt_version text NOT NULL`, `status text DEFAULT 'active'` | `user_id → public.profiles(id)`, `lesson_id → content.lessons(id)` | Server-only writes via `ai-conversation` |
| `ai.ai_messages` | `id uuid` | `session_id uuid NOT NULL`, `role text NOT NULL` (`user`, `assistant`, `system`), `content text NOT NULL`, `structured_payload jsonb`, `tokens_in int`, `tokens_out int`, `latency_ms int`, `estimated_cost_usd numeric(10,6)` | `session_id → ai.ai_sessions(id) ON DELETE CASCADE` | Server-only writes; cost & latency telemetry |
| `ai.ai_usage_quotas` | `id uuid` | `user_id uuid NOT NULL`, `quota_date date NOT NULL`, `turns_used int NOT NULL DEFAULT 0`, `stt_seconds_used int NOT NULL DEFAULT 0`, `tokens_used int NOT NULL DEFAULT 0`, `UNIQUE(user_id, quota_date)` | `user_id → public.profiles(id)` | Enforces free-tier daily caps |

### Domain 9 & 10: CMS Administration & Audit Operations (`admin`)
| Table | Primary Key | Key Columns & Constraints | Foreign Keys | Ownership & Write Authority |
| :--- | :--- | :--- | :--- | :--- |
| `admin.content_versions` | `id uuid` | `entity_type text NOT NULL`, `entity_id uuid NOT NULL`, `version_number int NOT NULL`, `snapshot jsonb NOT NULL`, `published_by uuid`, `published_by_label text`, `change_summary text`, `UNIQUE(entity_type, entity_id, version_number)` | `published_by → public.profiles(id) ON DELETE SET NULL` (`F-04`) | Immutable snapshots enabling rollback; preserves attribution label if staff account removed |
| `admin.content_reviews` | `id uuid` | `entity_type text NOT NULL`, `entity_id uuid NOT NULL`, `from_status content_status NOT NULL`, `to_status content_status NOT NULL`, `reviewer_id uuid`, `comment text` | `reviewer_id → public.profiles(id) ON DELETE SET NULL` (`F-04`) | Tracks review/approval trail |
| `admin.audit_logs` | `id uuid` | `actor_id uuid`, `actor_role text`, `action text NOT NULL`, `resource_type text NOT NULL`, `resource_id uuid`, `metadata jsonb`, `ip_hash text`, `created_at timestamptz NOT NULL DEFAULT now()` | `actor_id → public.profiles(id) ON DELETE SET NULL` | **Append-only; never updated or deleted** |
| `admin.deletion_requests` | `id uuid` | `user_id uuid NOT NULL`, `status text NOT NULL DEFAULT 'pending'` (`pending`, `processing`, `completed`, `failed`), `requested_at timestamptz DEFAULT now()`, `completed_at timestamptz`, `error_detail text` | Logical ref (no FK so request survives `auth.users` deletion) | Tracks GDPR/privacy erasure completion |

---

## 4. Indexing Strategy

1. **Foreign Key Coverage:** Explicit B-tree indexes on all FK columns (`course_id`, `unit_id`, `lesson_id`, `activity_id`, `user_id`, `session_id`) to avoid sequential scans during joins and RLS checks.
2. **RLS Hot-Path Indexes:** Composite indexes `(user_id, lesson_id)` on `learning.lesson_progress`, `(user_id, created_at DESC)` on `gamification.xp_transactions`, `(user_id, quota_date)` on `ai.ai_usage_quotas`.
3. **Published Content Partial Indexes:** `CREATE INDEX idx_lessons_published ON content.lessons (unit_id, sort_order) WHERE status = 'published' AND deleted_at IS NULL;` — speeds up learner catalog queries.
4. **Soft-Delete Partial Unique Indexes (`F-09`):**
   - `CREATE UNIQUE INDEX uq_courses_slug_active ON content.courses (slug) WHERE deleted_at IS NULL;`
   - `CREATE UNIQUE INDEX uq_lessons_slug_active ON content.lessons (slug) WHERE deleted_at IS NULL;`
   - `CREATE UNIQUE INDEX uq_lessons_unit_order_active ON content.lessons (unit_id, sort_order) WHERE deleted_at IS NULL;`
   - **Slug Reuse & Restoration Rule:** Soft-deleting a course/lesson frees its `slug` and `sort_order` for new active content. Restoring a soft-deleted record (`deleted_at = NULL`) requires checking for active slug/sort conflicts first; historical `admin.content_versions` snapshots remain keyed by immutable `entity_id` UUID, never by mutable `slug`.
5. **Vocabulary Search:** GIN trigram index (`pg_trgm`) on `content.vocabulary(term_vi, term_south_vi)` and `content.vocabulary_translations(meaning)` for fast Should-have vocabulary search.
6. **Retention Sweeps:** Partial index on `learning.user_recordings(expires_at) WHERE deleted_at IS NULL` for scheduled audio cleanup.

---

## 5. Soft-Delete, Hard-Delete, Staff Deactivation & `ON DELETE` Policy Matrix (`F-04`)

| Relationship / Table Group | `ON DELETE` Rule | Rationale & Account Deletion Impact |
| :--- | :--- | :--- |
| **Learner-owned records** (`profiles`, `user_preferences`, `user_roles`, `teacher_assignments`, `enrollments`, `learning_sessions`, `lesson_progress`, `activity_attempts`, `assessment_results`, `user_recordings`, `user_vocabulary_reviews`, `xp_transactions`, `streaks`, `user_badges`, `idempotency_keys`, `ai_sessions`, `ai_messages`, `ai_usage_quotas`) | **`ON DELETE CASCADE`** from `auth.users(id)` / `public.profiles(id)` | Guarantees `delete-user-data` cleanly purges all learner PII and behavioral rows without FK constraint violations (after private Storage objects are purged first). |
| **Staff authorship references** (`content.courses.created_by/approved_by`, `content.lessons.created_by/approved_by`, `content.audio_assets.uploaded_by`, `admin.content_versions.published_by`, `admin.content_reviews.reviewer_id`, `admin.audit_logs.actor_id`, `public.user_roles.granted_by`) | **`ON DELETE SET NULL`** (nullable columns + optional immutable `published_by_label` in snapshots) | **Shared curriculum, audio, versions, and audit logs are NEVER cascade-deleted** if a staff account is deleted. Standard operational policy for departing staff is **deactivation** (revoke roles in `user_roles` + ban/disable login in `auth.users`), preserving attribution; hard deletion remains safe without FK errors. |
| **Published curriculum parents** (`levels → courses → units → lessons → lesson_activities`) | **`ON DELETE RESTRICT`** on parent hierarchy | Prevents accidental hard-deletion of curriculum referenced by historical `learning.lesson_progress` or `activity_attempts`; CMS uses soft-delete (`deleted_at` + `status = 'archived'`). |
| **Optional activity/lesson links on `user_recordings`** (`lesson_id`, `activity_id`) | **`ON DELETE SET NULL`** | Allows retaining or purging recordings independently without orphaned FK failures. |
| **`admin.deletion_requests`** | No FK to `auth.users` (stores `user_id uuid` + status) | Preserves proof of completed erasure after `auth.users` is deleted. |

---

## 6. Internal `SECURITY DEFINER` Function Governance (`F-03`)

All server-authoritative transactional RPCs (`internal.complete_lesson_tx`, `internal.submit_assessment_tx`, `internal.record_activity_attempt_tx`, `internal.award_xp_tx`, `internal.reserve_ai_quota_tx`, `internal.release_ai_quota_tx`) MUST obey:
1. **Schema Isolation:** Created in schema `internal` (explicitly excluded from PostgREST exposed schemas).
2. **Ownership & Search Path:** Owned by migration admin role; declared `SECURITY DEFINER SET search_path = ''` with fully qualified `schema.table` identifiers.
3. **Explicit Privilege Lock:** Immediately followed by `REVOKE ALL ON FUNCTION internal.<fn>(...) FROM PUBLIC, anon, authenticated;` and `GRANT EXECUTE ON FUNCTION internal.<fn>(...) TO service_role;`.
4. **Validation & Idempotency:** Every internal mutation RPC validates `p_user_id` (passed by JWT-verified Edge Function, never raw client), validates resource existence/published status, and enforces `gamification.idempotency_keys` before mutating state.
5. **Read-Only RLS Helpers (`public.has_role`, `public.has_any_role`, `public.is_assigned_teacher`):** Declared `STABLE SECURITY DEFINER SET search_path = ''`, revoked from `PUBLIC` and `anon`, granted `EXECUTE` strictly to `authenticated` and `service_role`. They perform read-only `SELECT` checks against `public.user_roles` / `public.teacher_assignments` for `auth.uid()` only.

---

## 7. Migration Dependency Order

When implementation begins (Sprint 1+), migrations in `supabase/migrations/` must execute in this strict topological order:
1. `0001_extensions_and_schemas.sql` (`pgcrypto`, `pg_trgm`, schemas `content`, `learning`, `gamification`, `ai`, `admin`, `internal`, enums, `set_updated_at()` trigger).
2. `0002_identity_and_rbac.sql` (`profiles`, `user_roles`, `user_preferences`, `teacher_assignments`, auth signup trigger, role-helper SQL functions).
3. `0003_media_and_curriculum.sql` (`levels`, `audio_assets`, `media_variants`, `courses`, `units`, `lessons`).
4. `0004_learning_content_and_assessments.sql` (`lesson_activities`, `activity_items`, `vocabulary`, `vocabulary_translations`, `grammar_points`, `dialogues`, `dialogue_lines`, `content_localizations`, `quizzes`, `questions`, `answer_options`, learner-safe views).
5. `0005_learning_progress.sql` (`enrollments`, `learning_sessions`, `lesson_progress`, `activity_attempts`, `assessment_results`, `user_recordings`, `user_vocabulary_reviews`).
6. `0006_gamification.sql` (`xp_transactions`, `streaks`, `badges`, `user_badges`, `idempotency_keys`, transactional RPCs).
7. `0007_ai_domain.sql` (`prompt_templates`, `ai_sessions`, `ai_messages`, `ai_usage_quotas`).
8. `0008_admin_and_audit.sql` (`content_versions`, `content_reviews`, `audit_logs`, `deletion_requests`).
9. `0009_rls_policies_and_grants.sql` (Enable RLS on all tables, attach policies, revoke unintended public grants, storage bucket policies).
