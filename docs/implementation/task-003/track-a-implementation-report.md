# Track A — Implementation Report (TASK 003)

**Project:** Vietnamese4all (IVS Academy)  
**Track:** Track A — Local Monorepo & Shared Contracts (`G1`)  
**Status:** **`COMPLETE`**  
**Date:** 2026-11-30

---

## 1. Monorepo & 8 Shared Packages Implemented

| Package | Path | Key Exports | Dependencies (Acyclic) |
| :--- | :--- | :--- | :--- |
| `@v4a/config` | `packages/config` | `tsconfig.base.json` (strict TS) | None |
| `@v4a/shared-types` | `packages/shared-types` | `AppRole`, `ContentStatus`, `VietnameseAccent`, `ActivityType`, `LevelCode`, `UserProfile`, `AudioAssetMetadata`, `UnsupportedActivityFallback` | None |
| `@v4a/constants` | `packages/constants` | `LEVEL_CODES`, `PILOT_LEVEL_CODES`, `ACTIVITY_TYPES` (13), `FOUNDATIONAL_TOPICS` (12), `MAX_RECORDING_MS = 120000`, `XP_AWARD_SCHEDULE`, `AI_DEFAULT_QUOTAS`, `STORAGE_BUCKETS` | `@v4a/shared-types` |
| `@v4a/utils` | `packages/utils` | `isValidUuid`, `normalizeVietnameseForComparison` (diacritic-preserving), `normalizeForSearchOnly`, `computeNextStreak`, `formatDurationMs` | `@v4a/shared-types` |
| `@v4a/schemas` | `packages/schemas` | All **13 activity Zod schemas** (`schema_version: 1`, `.strict()`), `audioAssetMetadataSchema`, `serverQuestionAnswerKeySchema` (`F-08`), `parseActivitySafe()` | `@v4a/shared-types`, `@v4a/constants`, `zod` |
| `@v4a/api-contracts` | `packages/api-contracts` | `record-activity-attempt` (`F-07`), `complete-lesson`, `submit-assessment`, `publish-content`, `ai-conversation`, `speech-feedback`, `delete-user-data`, `apiErrorResponseSchema` (zero public `award-xp`) | `@v4a/shared-types`, `zod` |
| `@v4a/ai-contracts` | `packages/ai-contracts` | `AIProviderAdapter`, `SpeechProviderAdapter`, `aiConversationTurnResponseSchema`, `speechFeedbackResultSchema` (`tone_grading_claimed: false`), `aiQuotaStatusSchema`, `aiRetryPolicySchema` | `@v4a/shared-types`, `zod` |
| `@v4a/content-engine` | `packages/content-engine` | `resolveDialectAudio()`, `resolveActivityForClient()`, `gradeServerAnswerKey()`, `calculateLessonCompletionPct()` | `@v4a/shared-types`, `@v4a/constants`, `@v4a/schemas`, `@v4a/utils` |

---

## 2. Verification Evidence (All Passed Under Node `v22.16.0` Scoped Session)

- `pnpm build`: **`BUILD_EXIT=0`** (8/8 packages built) — `evidence/track-a-build-typecheck.txt`
- `pnpm typecheck`: **`TYPECHECK_EXIT=0`** (8/8 packages passed `tsc --noEmit`) — `evidence/track-a-build-typecheck.txt`
- `pnpm lint`: **`LINT_EXIT=0`** (ESLint 9 strict + zero React/Next/RN/Expo/Node built-in imports) — `evidence/track-a-lint.txt`
- `pnpm test` (`vitest run`): **`4/4` test files, `16/16` tests passed (`TEST_EXIT=0`)** — `evidence/track-a-vitest.txt`
- Local Git initialized (`git init`, zero remotes, `.gitignore` blocks `.env*`, `.env.example` contains placeholders only).
