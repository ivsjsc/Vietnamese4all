# Track C3 — A0 Sample Curriculum & Schema Validation Report (TASK 003)

**Project:** Vietnamese4all (IVS Academy)  
**Track:** Track C3 — Content Agent A0 Sample  
**Status:** `DRAFT — UNREVIEWED (Do NOT publish to Production)`  
**Sample Artifact:** `docs/implementation/task-003/evidence/a0-sample-lesson.json`  
**Date:** 2026-11-30

---

## 1. A0 Sample Lesson Overview
- **Level / Topic:** `A0` — Topic 2: *Greetings & Introductions* (`a0-greetings-hello-and-politeness`).
- **English-First UI + North/South Vietnamese Variants:** Contrasts `Chào bạn nhé` (Northern) vs. `Chào bạn nha` (Southern) and explains politeness particle `ạ`.
- **Activities Included (6 Activity Types):** `flashcard`, `shadowing`, `voice_recording` (30s activity cap <= 120s hard ceiling), `fill_blank`, `sentence_order`, `culture`.
- **Strict Answer Key Separation (`F-08`):** `learner_visible_activities` contains **zero** answer keys; `server_only_answer_keys` stores `fill_blank` North/South variants (`nhé` / `nha`) and `sentence_order` canonical sequences separately for `content.questions.answer_key`.

---

## 2. Schema Validation & Editorial Review Checklist
- **Automated `@v4a/schemas` Validation:** Validated against `lessonActivitySchema`, `serverQuestionAnswerKeySchema`, and `audioAssetMetadataSchema` (see `docs/implementation/task-003/evidence/a0-schema-validation.txt`).
- **Editorial & Licensing Gaps Explicitly Documented:**
  - [ ] Audio files (`hn_xin_chao_v1.mp3`, `sg_xin_chao_v1.mp3`) are **metadata placeholders only** (`PENDING_IVS_STUDIO_RECORDING`, `PENDING_IVS_LICENSE_VERIFICATION`). No unlicensed audio is included.
  - [ ] Requires qualified Vietnamese language reviewer approval (`approved_by != created_by`) before CMS `published` transition.
  - [ ] Status remains `draft`; **zero content published to production**.
