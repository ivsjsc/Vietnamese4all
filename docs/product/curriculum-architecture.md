# Curriculum Architecture — Vietnamese4all

**Project:** Vietnamese4all / IVS Vietnamese Learning Platform (IVS Academy)  
**Workstream:** WS04 — Content Architecture  
**Related ADRs:** `ADR-0006` (`ACCEPTED`), `ADR-0008` (`ACCEPTED`)  
**Date:** 2026-11-29

---

## 1. CEFR-Inspired Progression Framework

Vietnamese4all uses an internal CEFR-inspired progression (`A0 → C2`) designed specifically for Vietnamese phonology (6 tones, regional dialects, pronouns/politeness). **Compliance rule:** Never advertise as an official CEFR certification.

| Level | Status in Pilot (`ADR-0008`) | Pedagogical Focus |
| :--- | :---: | :--- |
| **A0 — Foundations** | `IN PILOT` | Vietnamese alphabet, vowels/consonants, 6-tone auditory recognition, basic greetings, numbers, survival phrases. |
| **A1 — Elementary** | `IN PILOT` | Daily survival across 12 real-life topics: ordering food/coffee, shopping, directions, family, time, basic etiquette. |
| **A2 — Pre-Intermediate** | `SELECTED IN PILOT` | Practical multi-turn dialogues: workplace basics, health/emergencies, travel problem-solving, natural Northern/Southern switching. |
| **B1 – C2** | `FUTURE` (Schema-ready) | Complex discussions, news/media comprehension, professional Vietnamese, cultural nuance. |

---

## 2. 12 Foundational Topics (Planning Target: ~60 Lessons)

| # | Topic | Pilot Levels | Example Flagship Scenario |
| :---: | :--- | :--- | :--- |
| 1 | Alphabet & Vietnamese Sounds | A0 | Tone awareness & initial/final sounds (North vs. South) |
| 2 | Greetings & Introductions | A0, A1 | Choosing pronouns (`anh/chị/em`) politely |
| 3 | Numbers, Dates & Time | A0, A1 | Prices, schedules, telling time |
| 4 | Family & Relationships | A1 | Introducing family & kinship pronouns |
| 5 | Food & Drinks | A1, A2 | **Flagship Voice Acting:** *"Ordering Coffee (Cà phê sữa đá)"* |
| 6 | Shopping & Money | A1 | Bargaining & paying at a local market |
| 7 | Transportation & Directions | A1, A2 | Riding Grab / giving street directions |
| 8 | Home & Daily Activities | A1 | Describing daily routines |
| 9 | Work & Business | A2 (selected) | Office introductions & meeting scheduling |
| 10 | Health & Emergencies | A2 (selected) | Visiting a pharmacy / describing symptoms |
| 11 | Travel & Tourism | A1, A2 (selected) | Hotel check-in & booking tickets |
| 12 | Vietnamese Culture & Social Etiquette | A0, A1, A2 | Dining etiquette, politeness particles (`ạ`, `nhé/nha`) |

---

## 3. Mandatory Lesson Quality Standard (10 Minimum Requirements)

Every lesson moving from `draft` to `review` must contain:
1. Clear `learning_objectives` (English-first).
2. `level` and `topic` assignment + `prerequisites`.
3. Target `vocabulary` with Northern/Southern variants when different.
4. Core `grammar_points` / sentence patterns.
5. Licensed native `audio_assets` with accent metadata (`north` / `south`).
6. Realistic `dialogue` / life context.
7. Balanced listening, speaking (shadowing/recording), and reading activities.
8. Server-gradable `quiz` / assessment criteria.
9. Beginner-friendly English explanations + cultural/pragmatic notes.
10. Authorship, source reference, reviewer approval, and version metadata.
