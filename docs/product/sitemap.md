# Sitemap & Navigation Structure — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS09 — Product Blueprint & UX  
**Status:** `PROPOSED` (Handoff contract for Stitch UX/UI & Qoder Web/Mobile)  
**Date:** 2026-11-29

---

## 1. Web Application Sitemap (`apps/web` — Next.js App Router)

```text
Public Routes (SEO-indexed, anon accessible)
├── /                           # Landing page (Value prop, North/South sample audio, CTA)
├── /about                      # IVS Academy & Vietnamese4all methodology
├── /courses                    # Public published course catalog (A0, A1, A2)
└── /courses/[slug]             # Course syllabus preview & Enroll CTA

Auth Routes (anon / redirect if signed in)
├── /login                      # Email/Password + Google OAuth
├── /signup                     # Registration + English-first welcome
├── /auth/callback              # OAuth PKCE callback
└── /reset-password             # Password recovery

Student Portal Routes (authenticated: student+)
├── /onboarding                 # Accent preference (North/South), daily goal, placement/level pick
├── /learn                      # Student Dashboard (Continue lesson, Streak, XP, Current unit)
├── /learn/lesson/[id]          # Full-screen Lesson & Activity Player + Completion Summary
├── /vocabulary                 # Vocabulary bank, North/South comparison, flashcards (Should: search/favorites)
├── /practice                   # Speaking hub: Shadowing, Voice Acting, Role-play, My Recordings
├── /tutor                      # AI Vietnamese Tutor & Scenario Conversation (gated by benchmark)
├── /progress                   # Detailed progress by Level/Topic, XP history, Badges
└── /profile                    # Profile, Preferences (accent, speed, AI consent), Account Deletion

Teacher Routes (authenticated: teacher / admin)
└── /teacher/students           # Assigned learners' progress overview (scoped by teacher_assignments)

CMS & Admin Routes (authenticated: content_editor / admin / super_admin; noindex)
├── /admin                      # Admin Dashboard (Pending reviews, recent publishes, system health)
├── /admin/content              # Levels, Courses, Units, Lessons tree manager
├── /admin/content/lesson/[id]  # Lesson & Activity Schema Editor + Live Student Preview
├── /admin/media                # Audio Library (North/South, speaker, license) & Course Media
├── /admin/reviews              # Review Queue (draft → review → approved → published / rollback)
├── /admin/users                # User & Teacher Assignment management (admin / super_admin)
└── /admin/audit                # Immutable Audit Logs viewer (admin / super_admin)
```

---

## 2. Android Application Navigation Structure (`apps/mobile` — Expo)

**Bottom Tab Navigator (5 Primary Tabs):**
1. **Home** — Daily goal ring, Streak/XP summary, "Continue Learning" hero card, Quick Speaking warm-up.
2. **Learn** — Level selector (`A0`, `A1`, `A2`), Course/Unit path, Lesson cards with completion status.
3. **Practice** — Speaking & Listening drills (Shadowing, Role-play/Voice Acting, Flashcards, AI Tutor when enabled).
4. **Progress** — Mastery by topic, XP history, Earned Badges, Recent recordings playback/management.
5. **Profile** — Dialect toggle (`Northern` / `Southern`), Audio speed default, Microphone/AI consent toggles, Account/Deletion settings.

**Modal / Stack Screens & Deep Links:**
- `v4a://learn/lesson/:id` → Full-screen Lesson Player (hides bottom tab bar).
- `v4a://auth/callback` → OAuth deep link handler.
- `v4a://practice/recording/:id` → Private recording playback & delete screen.
