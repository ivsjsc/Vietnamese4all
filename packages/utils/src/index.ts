/**
 * @v4a/utils — Pure, runtime-agnostic helpers (Web, Android, Deno Edge Functions).
 */

const UUID_V4_OR_STANDARD_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_V4_OR_STANDARD_REGEX.test(value);
}

/**
 * Normalizes Vietnamese text for server-side graded comparison (fill_blank, sentence_order).
 * Trims, collapses internal whitespace, lowercases, and NFC-normalizes while
 * STRICTLY PRESERVING Vietnamese diacritics and tone marks.
 */
export function normalizeVietnameseForComparison(input: string): string {
  return input
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('vi-VN');
}

/**
 * Strips diacritics ONLY for non-graded search indexing / lookup convenience.
 * NEVER use this function for quiz scoring or tone evaluation.
 */
export function normalizeForSearchOnly(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export interface StreakUpdateInput {
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null; // YYYY-MM-DD in learner timezone
  today_date: string; // YYYY-MM-DD in learner timezone
}

export interface StreakUpdateResult {
  current_streak: number;
  longest_streak: number;
  last_activity_date: string;
}

/** Pure streak calculation helper matching docs/product/gamification.md §3.2. */
export function computeNextStreak(input: StreakUpdateInput): StreakUpdateResult {
  const { current_streak, longest_streak, last_activity_date, today_date } = input;

  if (last_activity_date === today_date) {
    return {
      current_streak: Math.max(current_streak, 1),
      longest_streak: Math.max(longest_streak, current_streak, 1),
      last_activity_date: today_date,
    };
  }

  if (last_activity_date !== null) {
    const lastMs = Date.parse(`${last_activity_date}T00:00:00Z`);
    const todayMs = Date.parse(`${today_date}T00:00:00Z`);
    const diffDays = Math.round((todayMs - lastMs) / 86_400_000);
    if (diffDays === 1) {
      const next = current_streak + 1;
      return {
        current_streak: next,
        longest_streak: Math.max(longest_streak, next),
        last_activity_date: today_date,
      };
    }
  }

  return {
    current_streak: 1,
    longest_streak: Math.max(longest_streak, 1),
    last_activity_date: today_date,
  };
}

export function formatDurationMs(durationMs: number): string {
  const totalSeconds = Math.max(0, Math.round(durationMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
