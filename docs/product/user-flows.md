# Role-Based User Flows — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS09 — Product Blueprint & UX  
**Status:** `PROPOSED` (Handoff contract for Stitch & Qoder)  
**Date:** 2026-11-29

---

## 1. Student Onboarding & Placement Flow

```mermaid
flowchart LR
    A["Landing / Sign Up\n(Email or Google)"] --> B["Choose Preferred Dialect\n(Northern vs Southern\nwith sample audio)"]
    B --> C["Set Daily Goal\n(5 / 10 / 15 / 30 min)"]
    C --> D{"Prior Vietnamese\nExperience?"}
    D -->|"Complete Beginner"| E["Start at A0\nAlphabet & Sounds"]
    D -->|"Some Experience"| F["Quick Placement Quiz\n(Server-graded A0/A1/A2)"]
    F --> G["Recommended Starting Unit\n(Learner can override)"]
    E --> H["Student Dashboard (/learn)"]
    G --> H
```

---

## 2. Core Learning, Audio Recording & Lesson Completion Flow

1. **Enter Lesson:** Learner opens `/learn/lesson/[id]` → loads published `lesson` + ordered `lesson_activities` validated by `@v4a/schemas`.
2. **Dialect & Audio Controls:** Learner plays native audio in preferred dialect (`north` or `south`), can toggle to compare the alternate dialect, adjust playback speed (`0.75x`, `1.0x`, `1.25x`), and toggle Vietnamese transcript + English gloss.
3. **Speaking / Voice Acting / Recording Step:**
   - System checks microphone permission (shows clear English-first rationale if denied + settings link).
   - Learner records response (visual waveform + countdown timer, max 120s).
   - Learner plays back own recording alongside native model (**Listen–Record–Compare**).
   - Learner taps **Save** → uploads to private `user-recordings` bucket with retry-on-failure UX.
   - *(Optional, consent-gated)* Learner explicitly taps **"Get Transcript Feedback"** → checks `ai_recording_consent` → calls `speech-feedback`.
4. **Lesson Assessment & Completion:**
   - Quiz answers submitted via `submit-assessment` (with `Idempotency-Key`) → server returns graded results & English explanations.
   - Final step calls `complete-lesson` → server validates completion, awards XP, updates Streak, unlocks Badges.
   - Client renders Completion Summary (XP earned, Streak status, Next Lesson CTA).

---

## 3. AI Tutor Interaction Flow (Post-Benchmark Gate)

1. Learner opens `/tutor` (or launches scenario from a completed lesson, e.g., *"Ordering Coffee — A1"*).
2. System displays remaining daily turns (`quota_remaining`) and selected dialect (`Northern`/`Southern`).
3. Learner sends text (or optional STT voice input with consent).
4. Edge Function `ai-conversation` validates quota, runs Provider Adapter with curriculum-grounded prompt, returns structured response: Vietnamese reply + English translation + gentle grammar/vocabulary tip + 2–3 level-appropriate suggested replies.
5. On provider timeout/error or quota exhaustion: UI shows clear fallback message and links to pre-recorded Role-play practice (never crashes).

---

## 4. CMS Authoring, Review & Publishing Flow (`content_editor` → `admin`)

```mermaid
flowchart LR
    D["Draft\n(content_editor edits lesson,\nactivities & North/South audio)"] -->|"Zod validation +\nLicense metadata check"| R["Review\n(Queued in /admin/reviews)"]
    R -->|"Reviewer requests changes\n(comment logged)"| D
    R -->|"Language Reviewer / Admin approves\n(approved_by != created_by)"| A["Approved"]
    A -->|"publish-content Edge Function\nSnapshot → content_versions\nLog → audit_logs"| P["Published\n(Visible to Learners)"]
    P -->|"New edit creates draft v+1\nor Rollback restores snapshot"| AR["Archived / Superseded"]
```

---

## 5. Required UI States (Mandatory Across All 15 Flows)

Every Web and Android screen must explicitly design and implement:
- **Loading state** (skeletons/spinners, never blank flash).
- **Empty state** (helpful English-first guidance & primary CTA).
- **Error / Offline state** (non-destructive retry button; preserves unsent recording locally until uploaded).
- **Unauthorized / Permission Denied state** (clear redirect or microphone settings guidance).
- **Unsupported Activity Fallback** (if mobile app encounters a newer `schema_version`, shows "Update app to practice this activity" with a Skip option so lesson never crashes).
