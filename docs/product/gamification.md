# Learning Progress & Gamification Architecture — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS06 — Learning Progress & Gamification  
**Status:** `PROPOSED` (100% Server-Authoritative Design)  
**Date:** 2026-11-29

---

## 1. Server-Authoritative Principle

All progress milestones, assessment scores, XP balances, daily streaks, and badges are computed and persisted **exclusively server-side** (Supabase Edge Functions + PostgreSQL transactional RPCs). Clients display state returned by the server and never dictate XP amounts or lesson completion status.

---

## 2. Learning Progress Lifecycle

| Concept | Storage Table | Lifecycle & Recovery Rules |
| :--- | :--- | :--- |
| **Course Enrollment** | `learning.enrollments` | Created when learner starts a course or completes onboarding placement. Tracks `active` / `completed` status. |
| **Learning Sessions** | `learning.learning_sessions` | Tracks `platform` (`web` \| `android`), `started_at`, `ended_at`, `duration_seconds` for engagement analytics. |
| **Lesson Progression** | `learning.lesson_progress` | States: `not_started` → `in_progress` → `completed`. Stores `lesson_version` and `last_activity_id` so learners seamlessly resume across Web and Android (**Progress Recovery**). |
| **Exercise Attempts** | `learning.activity_attempts` | Append-only log submitted strictly via `record-activity-attempt` Edge Function (`internal.record_activity_attempt_tx`) with `attempt_number`, `is_correct`, `score`, `idempotency_key` (`F-07`). |
| **Assessment Results** | `learning.assessment_results` | Produced strictly by `submit-assessment` Edge Function against server-stored `answer_options.is_correct`. |

---

## 3. Gamification Mechanics (MVP Basic — Non-Distracting)

Gamification supports motivation without overwhelming beginners or copying Duolingo:

### 3.1. Experience Points (XP Ledger)
- Stored as an immutable append-only ledger in `gamification.xp_transactions` (total XP = `SUM(amount)` or maintained via materialized summary).
- **Proposed MVP Award Schedule (Server-Configured in `@v4a/constants`):**
  - First completion of a Lesson: `+25 XP`
  - Passing a Lesson Quiz (`>= passing_score_pct`): `+15 XP`
  - Completing a Speaking / Voice Acting recording activity (first time per lesson): `+10 XP`
  - Daily Streak Milestone Bonus (7-day, 30-day): `+20 XP` / `+50 XP`
- **Anti-Abuse:** XP awarding (`internal.award_xp_tx`) is strictly an internal `service_role`-only RPC — never exposed as a public student endpoint (`F-03`, `F-07`). Unique `(user_id, source_type, source_id)` or `idempotency_key` prevents farming XP by replaying the same lesson; daily sanity cap enforced server-side.

### 3.2. Streaks (`gamification.streaks`)
- Computed server-side using the learner's saved `timezone` (default `UTC`, updated via preferences).
- Qualifying event: Any verified lesson completion, quiz pass, or speaking practice submission on a calendar day increments `current_streak` by 1 if `last_activity_date = yesterday`, keeps it unchanged if `today`, or resets to `1` if `last_activity_date < yesterday`. Updates `longest_streak = GREATEST(longest_streak, current_streak)`.

### 3.3. Achievements / Badges (`gamification.badges` & `user_badges`)
- Evaluated automatically inside the post-completion PostgreSQL RPC transaction.
- **MVP Starter Badges:** *First Words* (complete Lesson 1), *Speak from Day One* (first voice recording saved), *Coffee Order Pro* (complete Voice Acting dialogue), *7-Day Consistency* (7-day streak), *A0 Graduate* (complete all A0 pilot units).

---

## 4. Idempotent Event Processing Flow

```mermaid
sequenceDiagram
    participant Client as Web / Android
    participant EF as Edge Function (complete-lesson)
    participant DB as PostgreSQL (Atomic RPC)

    Client->>EF: POST /complete-lesson (JWT + Idempotency-Key: uuid)
    EF->>DB: Check gamification.idempotency_keys (user_id, op, key)
    alt Already Processed
        DB-->>EF: Return cached response_snapshot
        EF-->>Client: 200 OK (exact previous result, 0 duplicate XP)
    else New Request
        EF->>DB: BEGIN TRANSACTION
        DB->>DB: Verify required activities & mark lesson_progress = completed
        DB->>DB: Insert xp_transactions + update streaks + evaluate badges
        DB->>DB: Store response_snapshot in idempotency_keys
        DB-->>EF: COMMIT + return updated state
        EF-->>Client: 200 OK
    end
```
