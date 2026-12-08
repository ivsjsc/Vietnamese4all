import type {
  AudioAssetMetadata,
  DialectAudioPair,
  VietnameseAccent,
} from '@v4a/shared-types';
import {
  parseActivitySafe,
  type ActivityParseOutcome,
  type ServerQuestionAnswerKey,
} from '@v4a/schemas';
import { normalizeVietnameseForComparison } from '@v4a/utils';

export interface ResolvedDialectAudio {
  asset: AudioAssetMetadata;
  resolvedAccent: VietnameseAccent;
  isFallback: boolean;
}

/**
 * Resolves the best available audio asset matching the learner's preferred dialect
 * (north -> neutral -> south, or south -> neutral -> north), always returning an
 * explicit resolvedAccent badge so learners are never misled (ADR-0006).
 */
export function resolveDialectAudio(
  pair: DialectAudioPair,
  preferredAccent: VietnameseAccent
): ResolvedDialectAudio | null {
  const order: VietnameseAccent[] =
    preferredAccent === 'south'
      ? ['south', 'neutral', 'north']
      : preferredAccent === 'neutral'
        ? ['neutral', 'north', 'south']
        : ['north', 'neutral', 'south'];

  for (const accent of order) {
    const candidate = pair[accent];
    if (candidate) {
      return {
        asset: candidate,
        resolvedAccent: accent,
        isFallback: accent !== preferredAccent,
      };
    }
  }
  return null;
}

/** Safely parses raw DB activity JSON for Web & Android rendering with version fallback. */
export function resolveActivityForClient(rawActivity: unknown): ActivityParseOutcome {
  return parseActivitySafe(rawActivity);
}

/**
 * Server-side grading helper for fill_blank & sentence_order (F-08).
 * Strictly preserves Vietnamese diacritics and accepts North/South variants.
 */
export function gradeServerAnswerKey(
  answerKey: ServerQuestionAnswerKey,
  learnerSubmission: { text_answers?: string[]; ordered_tokens?: string[] }
): { isCorrect: boolean; matchedCount: number; totalCount: number } {
  if (answerKey.kind === 'fill_blank') {
    const submitted = learnerSubmission.text_answers ?? [];
    let matchedCount = 0;

    for (const blank of answerKey.blanks) {
      const rawAns = submitted[blank.index] ?? '';
      const normalized = normalizeVietnameseForComparison(rawAns);
      const isMatch = blank.accepted_variants.some(
        (v) => normalizeVietnameseForComparison(v.text_vi) === normalized
      );
      if (isMatch) {
        matchedCount += 1;
      }
    }

    return {
      isCorrect: matchedCount === answerKey.blanks.length,
      matchedCount,
      totalCount: answerKey.blanks.length,
    };
  }

  // sentence_order
  const submittedTokens = (learnerSubmission.ordered_tokens ?? []).map(
    normalizeVietnameseForComparison
  );
  const isMatch = answerKey.accepted_sequences.some((seq) => {
    if (seq.length !== submittedTokens.length) return false;
    return seq.every((token, idx) => normalizeVietnameseForComparison(token) === submittedTokens[idx]);
  });

  return {
    isCorrect: isMatch,
    matchedCount: isMatch ? 1 : 0,
    totalCount: 1,
  };
}

export function calculateLessonCompletionPct(
  requiredActivityIds: readonly string[],
  completedActivityIds: readonly string[]
): number {
  if (requiredActivityIds.length === 0) return 100;
  const completedSet = new Set(completedActivityIds);
  const doneCount = requiredActivityIds.filter((id) => completedSet.has(id)).length;
  return Math.round((doneCount / requiredActivityIds.length) * 100);
}
