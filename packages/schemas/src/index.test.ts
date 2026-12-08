import { describe, expect, it } from 'vitest';
import {
  audioAssetMetadataSchema,
  lessonActivitySchema,
  parseActivitySafe,
  serverQuestionAnswerKeySchema,
} from './index';

const U1 = '11111111-1111-4111-8111-111111111111';
const U2 = '22222222-2222-4222-8222-222222222222';
const U3 = '33333333-3333-4333-8333-333333333333';

const base = {
  id: U1,
  schema_version: 1 as const,
  title_en: 'Sample Activity',
  instructions_en: 'Follow the prompt.',
  is_required: true,
  estimated_seconds: 60,
};

describe('@v4a/schemas — All 13 Activity Types', () => {
  const validFixtures = [
    { ...base, activity_type: 'vocabulary', payload: { vocabulary_ids: [U2], show_dialect_comparison: true, audio_auto_play: false } },
    { ...base, activity_type: 'flashcard', payload: { cards: [{ term_vi: 'xin chào', meaning_en: 'hello', audio_north_id: U2, audio_south_id: U3 }] } },
    { ...base, activity_type: 'listening', payload: { audio_north_id: U2, question_id: U3, allow_transcript_after_attempt: true, speeds: [0.75, 1.0] } },
    { ...base, activity_type: 'multiple_choice', payload: { question_id: U2, selection_mode: 'single', audio_optional: true } },
    { ...base, activity_type: 'fill_blank', payload: { sentence_template_vi: 'Tôi muốn uống ___ sữa đá.', blank_count: 1, question_id: U2 } },
    { ...base, activity_type: 'sentence_order', payload: { shuffled_tokens_vi: ['chào', 'Xin', 'bạn'], english_prompt: 'Hello friend', question_id: U2 } },
    { ...base, activity_type: 'matching', payload: { pairs: [{ left_id: 'l1', right_id: 'r1', left_type: 'text_vi', right_type: 'text_en', left_label: 'phở', right_label: 'noodle soup' }, { left_id: 'l2', right_id: 'r2', left_type: 'text_vi', right_type: 'text_en', left_label: 'trà', right_label: 'tea' }] } },
    { ...base, activity_type: 'shadowing', payload: { segments: [{ text_vi_north: 'Xin chào', audio_north_id: U2, pause_ms: 1500 }] } },
    { ...base, activity_type: 'voice_recording', payload: { prompt_en: 'Say hello', model_text_vi: 'Xin chào', model_audio_north_id: U2, max_duration_ms: 120_000 } },
    { ...base, activity_type: 'dialogue', payload: { dialogue_id: U2, show_translations_default: true } },
    { ...base, activity_type: 'voice_acting', payload: { dialogue_id: U2, learner_character_key: 'customer', auto_play_partner_lines: true, record_learner_lines: true } },
    { ...base, activity_type: 'role_play', payload: { scenario_en: 'Ordering coffee', turns: [{ partner_line_vi: 'Anh dùng gì ạ?', prompt_hint_en: 'Order iced milk coffee', sample_response_vi: 'Cho anh một cà phê sữa đá.', audio_north_id: U2 }], ai_enabled_flag: false } },
    { ...base, activity_type: 'culture', payload: { title_en: 'Polite particle ạ', body_markdown_en: 'Add ạ at the end.', dos_and_donts: [{ kind: 'do', text_en: 'Use ạ with elders' }], takeaway_en: 'Shows respect.' } },
  ];

  it('accepts valid payloads for all 13 activity types', () => {
    expect(validFixtures).toHaveLength(13);
    for (const fixture of validFixtures) {
      const result = lessonActivitySchema.safeParse(fixture);
      expect(result.success).toBe(true);
    }
  });

  it('rejects recording max_duration_ms exceeding canonical 120000 ms (F-05)', () => {
    const invalid = {
      ...base,
      activity_type: 'voice_recording',
      payload: {
        prompt_en: 'Too long',
        model_text_vi: 'Xin chào',
        model_audio_north_id: U2,
        max_duration_ms: 120_001,
      },
    };
    expect(lessonActivitySchema.safeParse(invalid).success).toBe(false);
  });

  it('rejects embedded answer_key inside learner-visible fill_blank payload (F-08)', () => {
    const leaked = {
      ...base,
      activity_type: 'fill_blank',
      payload: {
        sentence_template_vi: 'Cho tôi ___',
        blank_count: 1,
        question_id: U2,
        answer_key: ['cà phê'], // forbidden in learner payload
      },
    };
    expect(lessonActivitySchema.safeParse(leaked).success).toBe(false);
  });

  it('returns typed fallback for future schema_version without throwing', () => {
    const future = { ...base, schema_version: 2, activity_type: 'vocabulary', payload: {} };
    const outcome = parseActivitySafe(future);
    expect(outcome.supported).toBe(false);
    if (!outcome.supported) {
      expect(outcome.reason).toBe('unsupported_version');
      expect(outcome.fallback.skippable).toBe(true);
    }
  });

  it('returns typed fallback for unknown activity_type without throwing', () => {
    const unknownType = { ...base, activity_type: 'hologram_quiz', payload: {} };
    const outcome = parseActivitySafe(unknownType);
    expect(outcome.supported).toBe(false);
    if (!outcome.supported) {
      expect(outcome.reason).toBe('unsupported_type');
    }
  });

  it('validates server-only answer keys and 10-field audio metadata', () => {
    const fbKey = serverQuestionAnswerKeySchema.safeParse({
      kind: 'fill_blank',
      blanks: [
        {
          index: 0,
          accepted_variants: [
            { text_vi: 'dứa', accent: 'north' },
            { text_vi: 'thơm', accent: 'south' },
          ],
        },
      ],
    });
    expect(fbKey.success).toBe(true);

    const audioMeta = audioAssetMetadataSchema.safeParse({
      language_code: 'vi',
      accent: 'south',
      speaker_id: 'spk_saigon_01',
      duration_ms: 2400,
      mime_type: 'audio/mpeg',
      transcript: 'Xin chào anh',
      recording_source: 'ivs_studio',
      license_type: 'ivs_owned_cc0',
      version: 1,
      storage_path: 'a0/greetings/spk_saigon_01_001.mp3',
    });
    expect(audioMeta.success).toBe(true);
  });
});
