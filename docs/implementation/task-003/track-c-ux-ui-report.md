# Track C1 — UX/UI Design Specification & Review Report (TASK 003)

**Project:** Vietnamese4all (IVS Academy)  
**Track:** Track C1 — UX/UI Design (Stitch Workstream)  
**Platforms:** Next.js Web (Student Portal + CMS `/admin`) & React Native Android (Expo Dev Builds)  
**Status:** `COMPLETE (Specification & Design Tokens)`  
**Date:** 2026-11-30

---

## 1. Design Principles & English-First Direction
- **English-first UI & onboarding**, Vietnamese as the central learning content; i18n-ready string architecture (`en` at launch).
- **Friendly, focused, accessible** — original IVS Academy sub-brand aesthetic (not a Duolingo clone).
- **Voice-first ergonomics:** Prominent play/pause/replay, speed toggle (`0.75x`, `1.0x`, `1.25x`), explicit **Northern / Southern** dialect badge on every audio clip, and unambiguous microphone permission/recording/upload/retry states.
- **Pedagogical honesty:** Zero UI copy claiming "accurate 6-tone grading" in MVP.

---

## 2. Design Tokens (`@v4a/design-tokens` Specification — Web CSS Vars & RN Theme)

| Category | Token Name | Value | Usage |
| :--- | :--- | :--- | :--- |
| **Color — Brand** | `color.brand.primary` | `#0F766E` (Teal 700) | Primary CTAs, active tabs, audio play button (WCAG AA on white) |
| | `color.brand.secondary` | `#D97706` (Amber 600) | Streak flame, warm cultural highlights |
| | `color.brand.surface` | `#F0FDFA` (Teal 50) | Highlighted lesson cards & dialect comparison strip |
| **Color — Semantic** | `color.semantic.success` | `#15803D` | Correct quiz feedback, completed lesson |
| | `color.semantic.error` | `#B91C1C` | Incorrect answer, mic denied, upload error |
| | `color.semantic.recording` | `#DC2626` | Active microphone recording pulse |
| | `color.neutral.bg` / `surface` / `text` | `#F8FAFC` / `#FFFFFF` / `#0F172A` | High-contrast readable canvas |
| **Typography** | `font.ui` / `font.vi` | `Inter` / `Be Vietnam Pro` | `Be Vietnam Pro` guarantees crisp Vietnamese stacked diacritics (`ế`, `ộ`, `ử`) |
| | `type.scale` | `12, 14, 16, 18, 22, 28, 36 px` | Body >= 16px for diacritic legibility |
| **Spacing & Radius** | `space.*` / `radius.*` | `4, 8, 12, 16, 24, 32 px` / `8, 12, 16, 9999 px` | Consistent 4px grid; `48x48dp` min touch target on Android |

---

## 3. All 15 Approved UX/UI Flows & Screen Inventory

| # | Flow Name | Web Route | Android Screen | Mandatory States Covered |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Landing Page** | `/` | N/A (Web entry) | Public North/South sample audio, Pilot A0–A2 overview, Sign Up CTA |
| 2 | **Sign Up / Login** | `/login`, `/signup` | `AuthStack` | Email/Password + Google OAuth, validation errors, reset password |
| 3 | **Onboarding & Placement** | `/onboarding` | `OnboardingStack` | Dialect pick (`North`/`South`), daily goal, optional A0/A1/A2 placement |
| 4 | **Student Dashboard** | `/learn` | `Home` Tab | Continue lesson hero, daily goal ring, streak, XP, empty/loading/error |
| 5 | **Course / Unit / Lesson Nav** | `/courses`, `/learn` | `Learn` Tab | Level tabs (`A0`, `A1`, `A2`), locked/in-progress/completed cards |
| 6 | **Vocabulary & Flashcards** | `/vocabulary`, `/learn/lesson/[id]` | `Learn` / `Practice` | Term, North/South toggle, native audio, flip card, English example |
| 7 | **Listening Challenge** | `/learn/lesson/[id]` | `LessonPlayer` | Speed (`0.75x`/`1.0x`/`1.25x`), replay, transcript reveal post-attempt |
| 8 | **Shadowing Practice** | `/learn/lesson/[id]` | `Practice` / `LessonPlayer` | Model clip → visual pause timer → repeat prompt |
| 9 | **Voice Recording & Playback** | `/practice`, `/learn/lesson/[id]` | `LessonPlayer` | Mic permission prompt, denied recovery, waveform, 120s cap, Listen–Record–Compare, private upload + retry |
| 10 | **Dialogue & Voice Acting** | `/learn/lesson/[id]` | `LessonPlayer` | Flagship *"Ordering Coffee"*: partner auto-play → learner dubbing → sequential replay |
| 11 | **Role-Play Simulation** | `/practice`, `/learn/lesson/[id]` | `Practice` Tab | Scenario brief, turn hints, scripted responses (MVP), AI flag gated |
| 12 | **Quiz & Lesson Completion** | `/learn/lesson/[id]` | `LessonPlayer` | Server-graded feedback, English explanations, XP/streak/badge modal |
| 13 | **Progress, XP, Streak & Badges** | `/progress` | `Progress` Tab | Mastery by topic, XP ledger history, unlocked/locked badges |
| 14 | **Profile & Preferences** | `/profile` | `Profile` Tab | Dialect toggle, default speed, `ai_recording_consent` toggle, Delete Recording / Delete Account (`DELETE MY ACCOUNT`) |
| 15 | **CMS / Admin Workflow** | `/admin/*` | Web-only | Tree manager, Zod-validated Activity Builder, North/South audio upload (10-field metadata), Live Student Preview, `draft → review → approved → published` queue, Rollback, Audit logs |

---

## 4. Reusable Component Inventory & Web vs. Android Differences
- **Shared Conceptual Components:** `AudioPlayerBar`, `DialectBadge`, `VoiceRecorderWidget`, `ActivityShell` (includes `UnsupportedActivityFallback` card), `ProgressRing`, `EmptyErrorBanner`, `QuizFeedbackSheet`.
- **Web vs. Android Differences:** Web uses responsive sidebar + top bar + full CMS `/admin`; Android uses 5-tab bottom navigator (`Home`, `Learn`, `Practice`, `Progress`, `Profile`), hides tab bar in `LessonPlayer`, handles OS audio interruptions (calls, headphones, backgrounding), and uses `expo-secure-store`.
