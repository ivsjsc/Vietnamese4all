# ADR-0008: Pilot Scope Bounded to A0, A1, and Selected A2 Content

- **ADR ID:** ADR-0008
- **Status:** `ACCEPTED`
- **Owner:** Product Owner & Lead Technical Architect
- **Date:** 2026-11-29

## Context
The long-term curriculum framework spans CEFR-inspired levels A0 through C2 across 12+ foundational topics. Attempting to author, record (North/South audio), review, and QA all levels before launch would delay validation and dilute content quality.

## Decision
Bound the **Pilot / MVP content scope** strictly to:
- **A0 (Foundations):** Alphabet, Vietnamese sounds/tones introduction, core survival greetings, numbers/time.
- **A1 (Elementary):** Everyday survival situations across the 12 foundational topics (food & drinks, shopping, transport, family, daily life, culture/etiquette).
- **Selected A2 (Pre-Intermediate):** Targeted practical expansions (e.g., workplace basics, health/emergencies, travel problem-solving, multi-turn role-play).

All database schemas, CMS workflows, and UI navigation must support A0–C2 natively, while only Pilot-approved A0/A1/selected A2 content is required for launch. Levels are internal CEFR-inspired references and must not be marketed as official CEFR certification.

## Alternatives Considered
1. **Launch A0 only:** Rejected as too narrow for learners who already know basic phrases and want real-life dialogue/role-play.
2. **Launch full A0–B2 simultaneously:** Rejected due to audio recording, linguistic review, and QA bottlenecks.

## Consequences
- **Positive:** Focused curriculum authoring, realistic North/South audio production target, faster pilot feedback loop.
- **Trade-offs:** Exact pilot lesson count (within the ~60-lesson planning target) and pilot cohort definition remain `UNKNOWN` until confirmed by the Product Owner and Content Lead.

## Security / Privacy Impact
- Unpublished levels (B1–C2 or draft A2 units) remain hidden from learners via CMS `status` + PostgreSQL RLS policies.

## Migration / Rollback Impact
- Expanding to full A2 and B1–C2 is purely data-driven via CMS publishing with zero code or schema migrations required.
