# Database Entity-Relationship Diagram (ERD) — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS02 — Database Architecture  
**Status:** `PROPOSED` (Implementation-ready; covers all 10 domains)  
**Date:** 2026-11-29

---

## 1. Core Identity, Curriculum, Content, Media & Assessment ERD

```mermaid
erDiagram
    PROFILES ||--o{ USER_ROLES : "has"
    PROFILES ||--|| USER_PREFERENCES : "configures"
    PROFILES ||--o{ TEACHER_ASSIGNMENTS : "teaches_or_assigned"

    LEVELS ||--o{ COURSES : "categorizes"
    COURSES ||--o{ UNITS : "contains"
    UNITS ||--o{ LESSONS : "contains"

    LESSONS ||--o{ LESSON_ACTIVITIES : "has_ordered"
    LESSON_ACTIVITIES ||--o{ ACTIVITY_ITEMS : "contains"
    LESSONS ||--o{ DIALOGUES : "includes"
    DIALOGUES ||--o{ DIALOGUE_LINES : "composed_of"
    LESSONS ||--o{ GRAMMAR_POINTS : "explains"

    LEVELS ||--o{ VOCABULARY : "tags"
    VOCABULARY ||--o{ VOCABULARY_TRANSLATIONS : "localized_in"

    AUDIO_ASSETS ||--o{ DIALOGUE_LINES : "north_or_south_audio"
    AUDIO_ASSETS ||--o{ QUESTIONS : "listening_audio"

    LESSONS ||--o{ QUIZZES : "assessed_by"
    QUIZZES ||--o{ QUESTIONS : "contains"
    QUESTIONS ||--o{ ANSWER_OPTIONS : "has_choices"

    CONTENT_LOCALIZATIONS {
        uuid id PK
        text entity_type
        uuid entity_id
        text locale_code
        jsonb fields
    }
    MEDIA_VARIANTS {
        uuid id PK
        text asset_type
        text parent_entity_type
        uuid parent_entity_id
        text storage_path UK
        bigint size_bytes
    }

    PROFILES {
        uuid id PK
        text display_name
        text native_locale
        boolean onboarding_completed
        timestamptz deleted_at
    }
    USER_ROLES {
        uuid id PK
        uuid user_id FK
        app_role role
    }
    USER_PREFERENCES {
        uuid user_id PK,FK
        text ui_locale
        vietnamese_accent preferred_accent
        int daily_goal_minutes
        boolean ai_recording_consent
    }
    LEVELS {
        uuid id PK
        text code UK
        int sort_order UK
        boolean is_pilot_enabled
    }
    COURSES {
        uuid id PK
        uuid level_id FK
        text slug UK
        content_status status
        int current_version
    }
    UNITS {
        uuid id PK
        uuid course_id FK
        int sort_order
        content_status status
    }
    LESSONS {
        uuid id PK
        uuid unit_id FK
        text slug UK
        content_status status
        int current_version
        uuid created_by FK
        uuid approved_by FK
    }
    LESSON_ACTIVITIES {
        uuid id PK
        uuid lesson_id FK
        text activity_type
        int schema_version
        jsonb payload
    }
    AUDIO_ASSETS {
        uuid id PK
        vietnamese_accent accent
        text speaker_id
        int duration_ms
        text license_type
        text storage_path UK
    }
    QUIZZES {
        uuid id PK
        uuid lesson_id FK
        text quiz_type
        int passing_score_pct
    }
    QUESTIONS {
        uuid id PK
        uuid quiz_id FK
        text question_type
        int points
        jsonb answer_key "server-only (F-08)"
    }
    ANSWER_OPTIONS {
        uuid id PK
        uuid question_id FK
        text label_text
        boolean is_correct
    }
```

---

## 2. Learning Progress, Gamification, AI Tutor & Admin/Audit ERD

```mermaid
erDiagram
    PROFILES ||--o{ ENROLLMENTS : "enrolls_in"
    COURSES ||--o{ ENROLLMENTS : "tracks"

    PROFILES ||--o{ LEARNING_SESSIONS : "starts"
    PROFILES ||--o{ LESSON_PROGRESS : "tracks"
    LESSONS ||--o{ LESSON_PROGRESS : "measured_by"

    PROFILES ||--o{ ACTIVITY_ATTEMPTS : "submits"
    LESSONS ||--o{ ACTIVITY_ATTEMPTS : "scoped_to"
    LESSON_ACTIVITIES ||--o{ ACTIVITY_ATTEMPTS : "attempted_in"

    PROFILES ||--o{ ASSESSMENT_RESULTS : "earns"
    QUIZZES ||--o{ ASSESSMENT_RESULTS : "scored_in"

    PROFILES ||--o{ USER_RECORDINGS : "records"
    LESSONS ||--o{ USER_RECORDINGS : "contextualizes"
    LESSON_ACTIVITIES ||--o{ USER_RECORDINGS : "prompted_by"

    PROFILES ||--o{ USER_VOCABULARY_REVIEWS : "reviews"
    VOCABULARY ||--o{ USER_VOCABULARY_REVIEWS : "scheduled_for"

    PROFILES ||--o{ XP_TRANSACTIONS : "accumulates"
    PROFILES ||--|| STREAKS : "maintains"
    PROFILES ||--o{ USER_BADGES : "unlocks"
    BADGES ||--o{ USER_BADGES : "granted_as"
    PROFILES ||--o{ IDEMPOTENCY_KEYS : "deduplicates"

    PROFILES ||--o{ AI_SESSIONS : "initiates"
    PROMPT_TEMPLATES ||--o{ AI_SESSIONS : "versioned_by"
    AI_SESSIONS ||--o{ AI_MESSAGES : "contains"
    PROFILES ||--o{ AI_USAGE_QUOTAS : "bounded_by"

    PROFILES ||--o{ CONTENT_VERSIONS : "publishes"
    PROFILES ||--o{ CONTENT_REVIEWS : "reviews"
    PROFILES ||--o{ AUDIT_LOGS : "recorded_as_actor"

    IDEMPOTENCY_KEYS {
        uuid id PK
        uuid user_id FK
        text operation
        uuid idempotency_key UK
        jsonb response_snapshot
    }
    PROMPT_TEMPLATES {
        uuid id PK
        text use_case
        text version
        int schema_version
        boolean is_active
    }
    DELETION_REQUESTS {
        uuid id PK
        uuid user_id
        text status
        timestamptz requested_at
        timestamptz completed_at
    }

    LESSON_PROGRESS {
        uuid id PK
        uuid user_id FK
        uuid lesson_id FK
        int lesson_version
        text status
        int score_pct
        timestamptz completed_at
    }
    ACTIVITY_ATTEMPTS {
        uuid id PK
        uuid user_id FK
        uuid activity_id FK
        boolean is_correct
        int score
        uuid idempotency_key UK
    }
    USER_RECORDINGS {
        uuid id PK
        uuid user_id FK
        uuid lesson_id FK
        uuid activity_id FK
        text storage_path UK
        int duration_ms
        timestamptz expires_at
    }
    XP_TRANSACTIONS {
        uuid id PK
        uuid user_id FK
        text source_type
        int amount
        uuid idempotency_key UK
    }
    STREAKS {
        uuid user_id PK,FK
        int current_streak
        int longest_streak
        date last_activity_date
    }
    AI_SESSIONS {
        uuid id PK
        uuid user_id FK
        text use_case
        text provider
        text model
        text prompt_version
    }
    AI_MESSAGES {
        uuid id PK
        uuid session_id FK
        text role
        int tokens_in
        int tokens_out
        numeric estimated_cost_usd
    }
    CONTENT_VERSIONS {
        uuid id PK
        text entity_type
        uuid entity_id
        int version_number
        jsonb snapshot
    }
    AUDIT_LOGS {
        uuid id PK
        uuid actor_id FK
        text action
        text resource_type
        uuid resource_id
        timestamptz created_at
    }
```

---

## 3. Cardinality & Integrity Rules Verified

1. `auth.users (1) ─── (1) public.profiles (1) ─── (1) public.user_preferences (1) ─── (1) gamification.streaks`.
2. `content.levels (1) ─── (0..*) content.courses (1) ─── (0..*) content.units (1) ─── (0..*) content.lessons`.
3. Every `learning.*`, `gamification.*`, and `ai.*` user record carries a non-null `user_id` FK to `public.profiles(id)` enabling deterministic RLS evaluation.
4. `content.lessons` references both `created_by` and `approved_by`; publish workflow enforces `approved_by IS NOT NULL` and (for non-`super_admin`) `approved_by <> created_by`.
5. `content.answer_options` holds `is_correct` solely for server-side grading; clients query a learner-safe projection (`content.v_learner_answer_options`) that omits `is_correct`.
