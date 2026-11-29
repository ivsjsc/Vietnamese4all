# ADR-0006: English-First Learning Experience, North/South Vietnamese Audio & Shared Content Engine

- **ADR ID:** ADR-0006
- **Status:** `ACCEPTED`
- **Owner:** Product Owner & Lead Technical Architect
- **Date:** 2026-11-29

## Context
Vietnamese4all serves international learners with diverse backgrounds. Initial UI and pedagogical explanations must be accessible in English while keeping Vietnamese as the core target language. Vietnamese has major regional pronunciation and lexical differences between Northern (`north`) and Southern (`south`) dialects that must be taught transparently. Furthermore, Web and Android must render the exact same curriculum and interactive activities without duplicating logic.

## Decision
1. **English-First, i18n-Ready UI & Explanations:** Launch with English (`en`) as the primary UI/instruction language, while structuring all translations (`vocabulary_translations`, `content_localizations`, UI i18n keys) by `locale_code` so additional UI languages (e.g., Japanese, Korean, French, Chinese) can be added without schema redesign.
2. **Northern & Southern Vietnamese Audio Support:** Every audio asset carries mandatory dialect metadata (`accent`: `north` | `south` | `neutral`), `speaker_id`, `transcript`, `recording_source`, and `license_type`. Learners choose a preferred dialect in `user_preferences` while retaining access to compare the other variant.
3. **Shared, UI-Independent Content Engine:** All curriculum entities and 13+ activity types are defined via versioned Zod schemas (`schema_version`) in shared Monorepo packages (`packages/schemas`, `packages/content-engine`) consumed identically by Web, Android, CMS, and Supabase Edge Functions.

## Alternatives Considered
1. **Single dialect (Northern only):** Rejected because learners living/working in Ho Chi Minh City and Southern Vietnam need Southern pronunciation and vocabulary.
2. **Platform-specific activity logic in Web and Android separately:** Rejected due to high maintenance cost and scoring/progression divergence.

## Consequences
- **Positive:** Pedagogical accuracy, transparent dialect learning, strict Web/Android parity, and clean future localization.
- **Trade-offs:** Higher audio production and metadata discipline; CMS must enforce license and accent metadata before publishing.

## Security / Privacy Impact
- Audio assets must have verified copyright/licensing (`license_type`) before transitioning from `review` to `published`.

## Migration / Rollback Impact
- Schema-versioned activity payloads (`schema_version`) allow backward-compatible evolution and safe fallback rendering on older mobile app versions.
