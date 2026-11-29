# System Architecture — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS01 — Architecture Baseline  
**Status:** `PROPOSED (Pending TASK 002.3 Verification Sign-Off)` *(Logical & Component Architecture; Cloud Provisioning: `NEEDS APPROVAL`)*  
**Date:** 2026-11-29

---

## 1. Architectural Style

Vietnamese4all follows a **Modular Monolith Backend (Supabase) + Multi-Platform Client Monorepo** architecture:
- **Clients:** Next.js Web (Student Portal + CMS/Admin) and React Native Android (Expo Dev Builds).
- **Backend Core:** Supabase Platform (PostgreSQL + PostgREST Data API + Auth + Storage + Edge Functions).
- **Shared Core:** Framework-agnostic TypeScript packages (`packages/*`) enforcing identical validation, content schemas, and API contracts across all runtimes.

---

## 2. Component Boundaries

### 2.1. Web Application (`apps/web`)
- **Public Shell (`(public)`):** SEO-indexed landing pages, course catalog preview, dialect/method overview.
- **Auth Shell (`(auth)`):** Email/Password and Google OAuth flows using Supabase SSR helpers.
- **Student Portal (`(student)`):** Dashboard, Placement, Course/Unit/Lesson navigation, Activity Renderer, Web Audio Player/Recorder, Vocabulary, Progress, Profile, and AI Tutor UI.
- **CMS / Admin Portal (`admin/`):** Protected by server-side RBAC + RLS; provides Curriculum Editor, Activity Schema Builder (validated live with `packages/schemas`), Audio Uploader (with North/South & license metadata), Preview Renderer (reusing Student Portal Activity Renderer), Review/Publish Workflow, Version History, and Audit Viewer.

### 2.2. Android Application (`apps/mobile`)
- **Navigation Shell:** 5 primary tabs (`Home`, `Learn`, `Practice`, `Progress`, `Profile`) + deep links (`/lesson/:id`, auth callbacks).
- **Audio Session Manager (`services/audio`):** Native audio playback (speed control `0.75x`, `1.0x`, `1.25x`), microphone permissions, voice recording, OS interruption handling (incoming calls, headphone disconnect, background transitions), and queued upload retry.
- **Secure Storage (`services/auth`):** Stores Supabase session tokens exclusively in Android Keystore via `expo-secure-store`.
- **Shared Logic Consumer:** Imports activity schemas, progression helpers, and API contracts directly from `packages/*`.

### 2.3. Supabase Backend (`supabase/`)
- **Data API (PostgREST):** Handles RLS-protected reads (published courses, lessons, vocabulary, own profile/progress) and safe direct writes (profile preferences, draft CMS saves by authorized editors).
- **Edge Functions (Deno/TypeScript):** Handles all security-sensitive or external-provider workflows:
  - `record-activity-attempt`: Validates published lesson/activity & `schema_version`, records append-only `activity_attempts` via `internal.record_activity_attempt_tx` (`F-07`).
  - `complete-lesson`: Server-side validation, idempotent lesson completion via `internal.complete_lesson_tx`, triggers internal XP/streak update.
  - `submit-assessment`: Server-side quiz grading against `answer_options.is_correct` and `questions.answer_key` (`F-08`, never trusts client scores).
  - *(Internal RPC only — not public)* `internal.award_xp_tx`: Atomic ledger append + streak update + badge evaluation (`service_role` only, `F-03`/`F-07`).
  - `publish-content`: Enforces workflow transition rules (`review → approved → published`), snapshots immutable `content_versions`, writes `audit_logs`.
  - `ai-conversation`: JWT verify, daily quota check, prompt template hydration, Provider Adapter call, structured response validation, usage logging.
  - `speech-feedback`: Consent check, private recording fetch via short-lived signed URL, STT Provider Adapter call, transcript normalization.
  - `delete-user-data`: Orchestrates account deletion, private storage purge, and anonymized audit trail.
- **PostgreSQL Core:** 10 business domains organized across logical schemas (`public`, `content`, `learning`, `gamification`, `ai`, `admin`) with strict RLS and transactional RPCs.
- **Object Storage:** Dedicated buckets (`course-media`, `audio-lessons`, `avatars`, and private `user-recordings`, `admin-assets`, `exports`).

---

## 3. Key Cross-Cutting Runtime Flows

### 3.1. Lesson Execution & Server-Authoritative Completion
1. Client fetches published `lesson` + `lesson_activities` via Supabase Data API (RLS verifies `status = 'published'`).
2. Client validates each activity payload against `packages/schemas` (`type` + `schema_version`); unknown versions render a safe fallback card without crashing the lesson.
3. Learner interacts (listening, shadowing, recording, quizzes). Attempt payloads are submitted with a client-generated UUID `idempotency_key`.
4. `submit-assessment` / `complete-lesson` Edge Function verifies JWT (`auth.uid()`), grades answers against DB answer keys, executes an atomic PostgreSQL transaction updating `activity_attempts`, `lesson_progress`, `xp_transactions`, and `streaks`, and returns updated progress.

### 3.2. Voice Recording & Private Storage Flow
1. Client checks/requests microphone permission and records audio locally (enforcing canonical hard system ceiling **`120s` / `120000 ms`** from `@v4a/constants`, with optional shorter per-activity `max_duration_ms <= 120000`, distinct from the `10 MB` upload size cap and `12s` provider timeout — `F-05`).
2. Learner plays back locally to confirm.
3. Client uploads to private `user-recordings` bucket at path `{user_id}/{recording_uuid}.{ext}` (zero PII in filename; MIME/size enforced by Storage policy).
4. Client records metadata row in `learning.user_recordings` (RLS ensures `user_id = auth.uid()`).
5. Playback uses short-lived signed URLs (e.g., 15-minute TTL). Sending to `speech-feedback` occurs only on explicit user action with recorded consent.

### 3.3. CMS Content Publishing Flow
1. `content_editor` creates/edits content in `draft` status; Zod validates all activity payloads before save.
2. Editor submits to `review`; cannot self-approve (`reviewed_by != created_by` enforced in `publish-content` Edge Function).
3. `admin` / language reviewer verifies accuracy, North/South audio metadata, and `license_type`, then approves and publishes.
4. `publish-content` creates an immutable JSON snapshot in `admin.content_versions`, updates `published_at` and `current_version`, and logs to `admin.audit_logs`. Learners in-progress on older versions retain their historical `lesson_progress` intact.

---

## 4. Architectural Trade-Offs

| Decision Area | Chosen Approach | Trade-Off Accepted |
| :--- | :--- | :--- |
| **Backend Layer** | Supabase Data API + Edge Functions | Slightly more SQL/RLS discipline required upfront in exchange for zero custom server maintenance and unified Web/Android auth. |
| **CMS Hosting** | Embedded in `apps/web/src/app/admin` | Shares Next.js deployment with Student Portal (mitigated by strict RBAC + `noindex` + route isolation) in exchange for reusing the exact Activity Renderer for live content preview. |
| **Schema Exposure** | Controlled `public` views/tables + internal schemas | Extra migration discipline for grants/search_path in exchange for preventing accidental PostgREST exposure of `admin` or `ai` internals. |
| **Offline Support (MVP)** | Online-first with graceful error states & upload retry | Full offline lesson sync is deferred to `FUTURE` to avoid complex conflict resolution during Pilot. |
