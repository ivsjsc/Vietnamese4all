import { describe, expect, it } from 'vitest';
import type { AudioAssetMetadata } from '@v4a/shared-types';
import {
  calculateLessonCompletionPct,
  gradeServerAnswerKey,
  resolveDialectAudio,
} from './index';
import { computeNextStreak, normalizeVietnameseForComparison } from '@v4a/utils';

const northAsset: AudioAssetMetadata = {
  id: '11111111-1111-4111-8111-111111111111',
  language_code: 'vi',
  accent: 'north',
  speaker_id: 'spk_hn_01',
  duration_ms: 1500,
  mime_type: 'audio/mpeg',
  transcript: 'dứa',
  recording_source: 'ivs_studio',
  license_type: 'ivs_owned',
  version: 1,
  storage_bucket: 'audio-lessons',
  storage_path: 'a0/food/hn_dua.mp3',
};

const southAsset: AudioAssetMetadata = {
  ...northAsset,
  id: '22222222-2222-4222-8222-222222222222',
  accent: 'south',
  speaker_id: 'spk_sg_01',
  transcript: 'thơm',
  storage_path: 'a0/food/sg_thom.mp3',
};

describe('@v4a/content-engine & @v4a/utils', () => {
  it('resolves preferred dialect audio and marks fallback explicitly', () => {
    const exact = resolveDialectAudio({ north: northAsset, south: southAsset }, 'south');
    expect(exact?.resolvedAccent).toBe('south');
    expect(exact?.isFallback).toBe(false);

    const fallback = resolveDialectAudio({ north: northAsset }, 'south');
    expect(fallback?.resolvedAccent).toBe('north');
    expect(fallback?.isFallback).toBe(true);
  });

  it('grades fill_blank with North/South variants while strictly preserving diacritics', () => {
    const key = {
      kind: 'fill_blank' as const,
      blanks: [
        {
          index: 0,
          accepted_variants: [
            { text_vi: 'dứa', accent: 'north' as const },
            { text_vi: 'thơm', accent: 'south' as const },
          ],
        },
      ],
    };

    expect(gradeServerAnswerKey(key, { text_answers: ['  Dứa '] }).isCorrect).toBe(true);
    expect(gradeServerAnswerKey(key, { text_answers: ['thơm'] }).isCorrect).toBe(true);
    // Missing tone mark MUST be rejected!
    expect(gradeServerAnswerKey(key, { text_answers: ['dua'] }).isCorrect).toBe(false);
    expect(normalizeVietnameseForComparison('  Cà  Phê  ')).toBe('cà phê');
  });

  it('grades sentence_order against canonical sequences', () => {
    const key = {
      kind: 'sentence_order' as const,
      accepted_sequences: [['Xin', 'chào', 'bạn']],
    };
    expect(gradeServerAnswerKey(key, { ordered_tokens: ['xin', 'chào', 'bạn'] }).isCorrect).toBe(true);
    expect(gradeServerAnswerKey(key, { ordered_tokens: ['bạn', 'chào', 'Xin'] }).isCorrect).toBe(false);
  });

  it('computes streaks and lesson completion percentage accurately', () => {
    expect(computeNextStreak({ current_streak: 3, longest_streak: 5, last_activity_date: '2026-11-29', today_date: '2026-11-30' })).toEqual({
      current_streak: 4,
      longest_streak: 5,
      last_activity_date: '2026-11-30',
    });
    expect(computeNextStreak({ current_streak: 3, longest_streak: 5, last_activity_date: '2026-11-25', today_date: '2026-11-30' }).current_streak).toBe(1);
    expect(calculateLessonCompletionPct(['a', 'b', 'c', 'd'], ['a', 'b', 'c'])).toBe(75);
  });
});
