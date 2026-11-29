# Product Blueprint — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS09 — Product Blueprint & UX  
**Related ADRs:** `ADR-0006` (`ACCEPTED`), `ADR-0008` (`ACCEPTED`)  
**Date:** 2026-11-29

---

## 1. Product Positioning & Core Pillars

Vietnamese4all is a **free, practice-first Vietnamese learning platform** for international learners, operated as a sub-brand of **IVS Academy**.

- **5 Core Pillars (USP):** Learn by Doing • Speak from Day One • Vietnamese in Real Life • Voice-based Learning (Shadowing, Recording, Voice Acting/Dubbing, Role-play) • Controlled AI-assisted Learning.
- **Language Policy:** **English-first UI & explanations** at launch, architected for future multi-language UI localization (`locale_code`). Target learning content is Vietnamese with explicit **Northern (`north`) and Southern (`south`)** dialect audio and lexical notes.
- **Pedagogical Integrity:** Standard Speech-to-Text is **never** marketed as accurate 6-tone pronunciation grading. Levels A0–C2 are internal CEFR-inspired references, not official CEFR certification.

---

## 2. Pilot Scope Boundary (`ADR-0008`) — MVP vs. Should-Have vs. Future

| Capability | MVP / Pilot (`MUST HAVE`) | Near-Term (`SHOULD HAVE`) | Post-MVP (`FUTURE`) |
| :--- | :--- | :--- | :--- |
| **Curriculum Scope** | **A0 + A1 + Selected A2** across 12 foundational topics (planning target ~60 lessons; exact pilot launch subset `UNKNOWN`) | Full A2 expansion | B1, B2, C1, C2 |
| **Platforms** | Next.js Web (Student Portal + CMS) + React Native Android (Expo Dev Builds) | PWA polish & tablet layout | iOS App, Full Offline Sync |
| **Auth & Profile** | Email + Google Auth (Supabase Auth), Profile, Accent Preference (`north`/`south`), Placement / Level selection | Account linking enhancements | IVS Academy OIDC SSO (`ADR-0003`) |
| **Learning & Speaking** | Vocabulary, Visual Flashcards, Listening Challenge, Shadowing, Listen–Record–Compare (private storage + playback), Basic Role-play & Voice Acting, Quizzes | Spaced Repetition (`Smart Review`), Audio speed control (`0.75x–1.25x`), Subtitles toggle, Vocab Search, Favorites, Word Games | Advanced multi-character Voice Acting, Real-life Missions, Live Classes, Certificates |
| **Gamification** | Basic XP ledger, Daily Streak, Core Badges | Weekly goals, Push notifications | Leaderboards / Social cohorts |
| **AI & Speech** | Controlled AI Tutor / Conversation **only after passing Gemini vs. OpenAI benchmark** (Sprint 6 gate) | Consent-gated STT transcript helper | Verified 6-tone acoustic pronunciation lab |
| **CMS & Admin** | Full Curriculum/Activity editor, North/South audio upload with license metadata, Live preview, `draft → review → approved → published → archived`, Versioning & Audit logs | Bulk CSV/JSON import, Localization editor for non-English UI | Multi-organization partner CMS |

---

## 3. Platform Responsibility Split (Web vs. Android)

- **Web (`apps/web`):** Full Student Learning Portal + SEO-friendly Public Course Catalog + Teacher Progress View + **CMS/Admin Portal (`/admin`)**.
- **Android (`apps/mobile`):** Mobile-first Student Learning Experience optimized for daily on-the-go listening, shadowing, microphone recording, and short practice sessions. CMS/Admin is **Web-only**.
