# Activity Engine Specification — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS05 — Activity Engine  
**Related ADR:** `ADR-0006` (`ACCEPTED`)  
**Status:** `PROPOSED` (Authoritative contract for `@v4a/schemas` & `@v4a/content-engine`)  
**Date:** 2026-11-29

---

## 1. Core Architecture

A Lesson consists of an ordered sequence of `lesson_activities`. Rather than creating 13 separate relational tables or storing untyped JSONB, every activity conforms to a **discriminated union Zod schema** keyed by `(activity_type, schema_version)` inside `@v4a/schemas`.

### Base Envelope (All Activities)
```typescript
// Conceptual contract in packages/schemas (no production code in TASK 002)
BaseActivityEnvelope = {
  id: uuid,
  activity_type: ActivityTypeEnum, // 13 supported types
  schema_version: integer >= 1,
  title_en: string,
  instructions_en: string,
  is_required: boolean,
  estimated_seconds: integer,
  payload: ActivitySpecificPayload // discriminated by activity_type + schema_version
}
```

---

## 2. The 13 Supported Activity Types

| # | `activity_type` | Pedagogical Role | Key Payload Fields (`schema_version: 1`) | Scoring / Completion Rule | Priority |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | `vocabulary` | Introduce target terms | `vocabulary_ids[]`, `show_dialect_comparison`, `audio_auto_play` | Completed when all terms viewed & audio played | MVP |
| 2 | `flashcard` | Visual/audio recall | `cards: [{ term_vi, term_south_vi?, meaning_en, image_path?, audio_north_id, audio_south_id }]` | Completed when all cards flipped & self-rated | MVP |
| 3 | `listening` | Audio comprehension | `audio_north_id`, `audio_south_id`, `question_id`, `allow_transcript_after_attempt`, `speeds[]` | Server-graded via `submit-assessment` | MVP |
| 4 | `multiple_choice` | Recognition & grammar | `question_id`, `selection_mode` (`single` \| `multi`), `audio_optional` | Server-graded (`answer_options.is_correct`) | MVP |
| 5 | `fill_blank` | Cloze sentence recall | `sentence_template_vi`, `blank_count`, `word_bank[]?`, `question_id` *(learner-visible only; zero answer keys in payload — `F-08`)* | Server-graded against `content.questions.answer_key` (multi-blank accepted variants incl. North/South synonyms; case/whitespace normalized, diacritics preserved) | MVP |
| 6 | `sentence_order` | Word order & syntax | `shuffled_tokens_vi[]`, `english_prompt`, `audio_hint_id?`, `question_id` *(learner-visible only; zero canonical order in payload — `F-08`)* | Server-graded against `content.questions.answer_key` (canonical token sequence + valid regional word orders) | Should / MVP |
| 7 | `matching` | Pair Vietnamese ↔ English/Audio | `pairs: [{ left_id, right_id, left_type, right_type }]` | Local feedback + server attempt log on full match | MVP |
| 8 | `shadowing` | Rhythm & intonation mimicry | `segments: [{ text_vi_north, text_vi_south?, audio_north_id, audio_south_id, pause_ms }]` | Completed after completing segments (optional recording) | MVP |
| 9 | `voice_recording` | Listen–Record–Compare | `prompt_en`, `model_text_vi`, `model_audio_north_id`, `model_audio_south_id`, `max_duration_ms` | Completed upon local playback confirmation + private upload | MVP |
| 10 | `dialogue` | Contextual comprehension | `dialogue_id`, `show_translations_default`, `comprehension_question_ids[]?` | Completed after listening through dialogue (+ optional quiz) | MVP |
| 11 | `voice_acting` | Dialogue dubbing (Flagship) | `dialogue_id`, `learner_character_key`, `auto_play_partner_lines`, `record_learner_lines` | Completed when learner records assigned character lines & replays | MVP (Basic) |
| 12 | `role_play` | Guided real-life simulation | `scenario_en`, `turns: [{ partner_line, prompt_hint_en, sample_response_vi, audio_ids }]`, `ai_enabled_flag` | MVP: scripted branching/recording; Post-benchmark: optional AI turn | MVP (Basic) |
| 13 | `culture` | Pragmatics & etiquette | `title_en`, `body_markdown_en`, `dos_and_donts[]`, `example_audio_id?`, `takeaway_en` | Completed on reading & acknowledging takeaway | MVP |

---

## 3. Learner-Visible vs. Server-Only Data Separation (`F-08`)

1. **Learner-Visible Activity Content (`content.lesson_activities.payload`):** Contains ONLY prompts, templates, shuffled tokens, audio references, and UI hints. Embedding correct answers or canonical solutions inside `payload` for graded activities is strictly prohibited.
2. **Server-Only Answer Keys (`content.answer_options.is_correct` & `content.questions.answer_key`):** Excluded from learner column `GRANT SELECT` (`RLS-11`, `RLS-16`). `content.questions.answer_key` JSONB supports:
   - `fill_blank`: `{ blanks: [{ index: number, accepted_variants: [{ text_vi: string, accent?: 'north' | 'south' | 'neutral' }] }] }`
   - `sentence_order`: `{ accepted_sequences: string[][] }`
   - Normalization rule: Trim whitespace, collapse internal spaces, case-fold, **strictly preserve Vietnamese diacritics/tones**.
3. **Server-Generated Scoring Results (`learning.activity_attempts` & `learning.assessment_results`):** Produced exclusively by `record-activity-attempt` and `submit-assessment` Edge Functions; invalid or unsupported `schema_version` submissions return `400 VALIDATION_ERROR`.

---

## 4. Runtime Rendering, Validation, Retry & Fallback Contracts

1. **Dual-End Validation:** CMS validates payloads with `@v4a/schemas` before saving/publishing; Web and Android parse payloads through the exact same Zod parser before rendering.
2. **Unsupported Activity / Version Fallback:** If a client receives an unknown `activity_type` or a `schema_version` newer than its bundled `@v4a/schemas` (common on older Android installs), `@v4a/content-engine` returns a typed `UnsupportedActivityFallback` descriptor. The UI renders a graceful card (*"Update Vietnamese4all to try this new activity"*) with a **Continue** button so the lesson never crashes.
3. **Retry Behavior:** Learners may retry practice activities unlimited times; `record-activity-attempt` logs `attempt_number` in `learning.activity_attempts` for analytics, while `complete-lesson` and internal `internal.award_xp_tx` remain strictly idempotent (XP awarded once per lesson completion — `F-07`).
4. **Accessibility:** Every audio activity requires visible play/pause/replay controls, keyboard shortcuts on Web, accessible labels (`accessibilityLabel` on Android), and full Vietnamese transcript + English translation support.
5. **Offline Considerations (MVP):** Lesson payloads remain in memory during an active session; if network drops mid-lesson or during recording upload, Web/Android keeps the local audio file and attempt payload queued in session state with an explicit **Retry Upload / Retry Submit** button using the same `Idempotency-Key`.
