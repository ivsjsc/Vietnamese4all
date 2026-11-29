# Speech & Audio Architecture — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS07 — AI & Speech Architecture & WS09 (Audio/Speaking)  
**Related ADRs:** `ADR-0004`, `ADR-0006`, `ADR-0007`  
**Date:** 2026-11-29

---

## 1. Core Architectural Separation: Curriculum Audio vs. Learner Recordings

| Aspect | Curriculum Audio (`audio-lessons`) | Learner Recordings (`user-recordings`) |
| :--- | :--- | :--- |
| **Source** | Professionally recorded & licensed native speakers (`north` / `south`) | Learner microphone capture (Web MediaRecorder / Android Expo Audio) |
| **Bucket Visibility** | Public CDN (read-only) | **Strictly PRIVATE** (owner-only RLS + 15-min signed URLs) |
| **Format Standards** | Normalized `audio/mpeg` (MP3 128kbps) or `audio/mp4` (AAC) | `audio/webm` (Web) / `audio/mp4` (`.m4a`, Android); max 10 MB, max 120s |
| **Metadata** | 10 mandatory Blueprint fields including `license_type` & `accent` | `user_id`, `lesson_id`, `activity_id`, `duration_ms`, `expires_at` (zero PII in path) |
| **Retention** | Permanent (versioned via CMS) | Auto-purged after retention TTL (`PROPOSED`: 90 days) or immediate user delete |

---

## 2. MVP Speaking Loop (Works 100% Without AI Dependency)

To guarantee a rock-solid **"Speak from Day One"** experience regardless of AI/STT benchmark outcomes:
1. **Shadowing & Listen–Record–Compare:** Learner listens to native Northern or Southern model audio (with speed control `0.75x / 1.0x / 1.25x`), records own voice, and immediately plays back side-by-side against the native model.
2. **Voice Acting / Dialogue Dubbing (Flagship):** App plays Character A's native audio → prompts learner to record Character B's line → compiles sequential playback so learner hears themselves inside the real conversation.
3. **Android Native Audio Resilience (`ADR-0004`):**
   - Just-in-time microphone permission check with graceful denial recovery.
   - Handles OS audio interruptions (incoming phone calls, Bluetooth/wired headphone unplugging, app backgrounding) by pausing recording cleanly without corrupting the local file.
   - Local queue + exponential backoff retry if network fails during upload to `user-recordings`.

---

## 3. Consent-Gated Speech-to-Text (STT) & Pronunciation Boundaries

### 3.1. Strict Pedagogical Boundary on Vietnamese 6 Tones
- **Rule:** Standard Speech-to-Text (Gemini audio / OpenAI Whisper / GPT-4o-transcribe) predicts likely words using language-model priors — meaning it often "auto-corrects" a learner's mispronounced tone into the expected word, or mis-transcribes valid Southern accents.
- **Therefore (Non-Negotiable):**
  - MVP **MUST NOT** claim *"Accurate 6-Tone Pronunciation Grading"* based on STT output.
  - STT feedback in MVP/Should-have is strictly framed as **Transcript Recognition & Practice Hints** (*"Here is what the recognizer heard vs. the target phrase — replay your recording to compare your tones with the native speaker"*).
  - True acoustic F0 pitch-contour / 6-tone pronunciation analysis is explicitly scoped to **`FUTURE`** pending dedicated phonetic model validation.

### 3.2. Speech Provider Adapter Flow (`speech-feedback` Edge Function)
1. Client sends `{ recording_id, expected_text_vi?, accent }` only when learner explicitly taps **"Analyze Recording"**.
2. Edge Function verifies JWT, confirms `user_preferences.ai_recording_consent = true` (returns `CONSENT_REQUIRED` otherwise), checks daily STT second quota (`ai.ai_usage_quotas`), and verifies `recording.user_id = auth.uid()`.
3. Edge Function retrieves audio via internal 120s signed URL, invokes configured `SpeechProviderAdapter` (`gemini` | `openai`), normalizes transcript + confidence, persists transcript to `learning.user_recordings`, and returns structured feedback.
