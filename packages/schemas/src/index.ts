import { z } from 'zod';
import {
  ALLOWED_LESSON_AUDIO_MIME_TYPES,
  MAX_RECORDING_MS,
  MIN_RECORDING_MS,
  PLAYBACK_SPEEDS,
  SUPPORTED_ACTIVITY_SCHEMA_VERSION,
} from '@v4a/constants';
import type { UnsupportedActivityFallback } from '@v4a/shared-types';

const uuidSchema = z.string().uuid();
const accentSchema = z.enum(['north', 'south', 'neutral']);

/** Mandatory 10-field audio metadata schema (Blueprint Section 4 & ADR-0006). */
export const audioAssetMetadataSchema = z
  .object({
    language_code: z.string().min(2).max(10).default('vi'),
    accent: accentSchema,
    speaker_id: z.string().min(1),
    duration_ms: z.number().int().positive(),
    mime_type: z.enum(ALLOWED_LESSON_AUDIO_MIME_TYPES),
    transcript: z.string().min(1),
    recording_source: z.string().min(1),
    license_type: z.string().min(1),
    version: z.number().int().positive().default(1),
    storage_path: z.string().min(1),
  })
  .strict();

const baseEnvelopeFields = {
  id: uuidSchema,
  schema_version: z.literal(SUPPORTED_ACTIVITY_SCHEMA_VERSION),
  title_en: z.string().min(1),
  instructions_en: z.string().min(1),
  is_required: z.boolean().default(true),
  estimated_seconds: z.number().int().positive(),
};

/** 1. vocabulary */
export const vocabularyActivitySchema = z
  .object({
    ...baseEnvelopeFields,
    activity_type: z.literal('vocabulary'),
    payload: z
      .object({
        vocabulary_ids: z.array(uuidSchema).min(1),
        show_dialect_comparison: z.boolean().default(true),
        audio_auto_play: z.boolean().default(false),
      })
      .strict(),
  })
  .strict();

/** 2. flashcard */
export const flashcardActivitySchema = z
  .object({
    ...baseEnvelopeFields,
    activity_type: z.literal('flashcard'),
    payload: z
      .object({
        cards: z
          .array(
            z
              .object({
                term_vi: z.string().min(1),
                term_south_vi: z.string().min(1).optional(),
                meaning_en: z.string().min(1),
                image_path: z.string().min(1).optional(),
                audio_north_id: uuidSchema,
                audio_south_id: uuidSchema.optional(),
              })
              .strict()
          )
          .min(1),
      })
      .strict(),
  })
  .strict();

/** 3. listening */
export const listeningActivitySchema = z
  .object({
    ...baseEnvelopeFields,
    activity_type: z.literal('listening'),
    payload: z
      .object({
        audio_north_id: uuidSchema,
        audio_south_id: uuidSchema.optional(),
        question_id: uuidSchema,
        allow_transcript_after_attempt: z.boolean().default(true),
        speeds: z.array(z.number().refine((n) => (PLAYBACK_SPEEDS as readonly number[]).includes(n))).min(1),
      })
      .strict(),
  })
  .strict();

/** 4. multiple_choice (zero answer keys in learner payload — F-01/F-08) */
export const multipleChoiceActivitySchema = z
  .object({
    ...baseEnvelopeFields,
    activity_type: z.literal('multiple_choice'),
    payload: z
      .object({
        question_id: uuidSchema,
        selection_mode: z.enum(['single', 'multi']),
        audio_optional: z.boolean().default(true),
      })
      .strict(),
  })
  .strict();

/** 5. fill_blank (learner-visible only; server keys stored in content.questions.answer_key — F-08) */
export const fillBlankActivitySchema = z
  .object({
    ...baseEnvelopeFields,
    activity_type: z.literal('fill_blank'),
    payload: z
      .object({
        sentence_template_vi: z.string().min(1),
        blank_count: z.number().int().min(1).max(10),
        word_bank: z.array(z.string().min(1)).optional(),
        question_id: uuidSchema,
      })
      .strict(),
  })
  .strict();

/** 6. sentence_order (learner-visible shuffled tokens only — F-08) */
export const sentenceOrderActivitySchema = z
  .object({
    ...baseEnvelopeFields,
    activity_type: z.literal('sentence_order'),
    payload: z
      .object({
        shuffled_tokens_vi: z.array(z.string().min(1)).min(2),
        english_prompt: z.string().min(1),
        audio_hint_id: uuidSchema.optional(),
        question_id: uuidSchema,
      })
      .strict(),
  })
  .strict();

/** 7. matching */
export const matchingActivitySchema = z
  .object({
    ...baseEnvelopeFields,
    activity_type: z.literal('matching'),
    payload: z
      .object({
        pairs: z
          .array(
            z
              .object({
                left_id: z.string().min(1),
                right_id: z.string().min(1),
                left_type: z.enum(['text_vi', 'audio']),
                right_type: z.enum(['text_en', 'image', 'text_vi']),
                left_label: z.string().min(1),
                right_label: z.string().min(1),
              })
              .strict()
          )
          .min(2),
      })
      .strict(),
  })
  .strict();

/** 8. shadowing */
export const shadowingActivitySchema = z
  .object({
    ...baseEnvelopeFields,
    activity_type: z.literal('shadowing'),
    payload: z
      .object({
        segments: z
          .array(
            z
              .object({
                text_vi_north: z.string().min(1),
                text_vi_south: z.string().min(1).optional(),
                audio_north_id: uuidSchema,
                audio_south_id: uuidSchema.optional(),
                pause_ms: z.number().int().min(500).max(10_000),
              })
              .strict()
          )
          .min(1),
      })
      .strict(),
  })
  .strict();

/** 9. voice_recording (canonical ceiling <= 120000 ms — F-05) */
export const voiceRecordingActivitySchema = z
  .object({
    ...baseEnvelopeFields,
    activity_type: z.literal('voice_recording'),
    payload: z
      .object({
        prompt_en: z.string().min(1),
        model_text_vi: z.string().min(1),
        model_audio_north_id: uuidSchema,
        model_audio_south_id: uuidSchema.optional(),
        max_duration_ms: z.number().int().min(MIN_RECORDING_MS).max(MAX_RECORDING_MS),
      })
      .strict(),
  })
  .strict();

/** 10. dialogue */
export const dialogueActivitySchema = z
  .object({
    ...baseEnvelopeFields,
    activity_type: z.literal('dialogue'),
    payload: z
      .object({
        dialogue_id: uuidSchema,
        show_translations_default: z.boolean().default(true),
        comprehension_question_ids: z.array(uuidSchema).optional(),
      })
      .strict(),
  })
  .strict();

/** 11. voice_acting (Flagship dialogue dubbing) */
export const voiceActingActivitySchema = z
  .object({
    ...baseEnvelopeFields,
    activity_type: z.literal('voice_acting'),
    payload: z
      .object({
        dialogue_id: uuidSchema,
        learner_character_key: z.string().min(1),
        auto_play_partner_lines: z.boolean().default(true),
        record_learner_lines: z.boolean().default(true),
      })
      .strict(),
  })
  .strict();

/** 12. role_play */
export const rolePlayActivitySchema = z
  .object({
    ...baseEnvelopeFields,
    activity_type: z.literal('role_play'),
    payload: z
      .object({
        scenario_en: z.string().min(1),
        turns: z
          .array(
            z
              .object({
                partner_line_vi: z.string().min(1),
                prompt_hint_en: z.string().min(1),
                sample_response_vi: z.string().min(1),
                audio_north_id: uuidSchema,
                audio_south_id: uuidSchema.optional(),
              })
              .strict()
          )
          .min(1),
        ai_enabled_flag: z.boolean().default(false),
      })
      .strict(),
  })
  .strict();

/** 13. culture */
export const cultureActivitySchema = z
  .object({
    ...baseEnvelopeFields,
    activity_type: z.literal('culture'),
    payload: z
      .object({
        title_en: z.string().min(1),
        body_markdown_en: z.string().min(1),
        dos_and_donts: z
          .array(
            z
              .object({
                kind: z.enum(['do', 'dont']),
                text_en: z.string().min(1),
              })
              .strict()
          )
          .min(1),
        example_audio_id: uuidSchema.optional(),
        takeaway_en: z.string().min(1),
      })
      .strict(),
  })
  .strict();

/** Discriminated union of all 13 approved Activity Engine types (v1). */
export const lessonActivitySchema = z.discriminatedUnion('activity_type', [
  vocabularyActivitySchema,
  flashcardActivitySchema,
  listeningActivitySchema,
  multipleChoiceActivitySchema,
  fillBlankActivitySchema,
  sentenceOrderActivitySchema,
  matchingActivitySchema,
  shadowingActivitySchema,
  voiceRecordingActivitySchema,
  dialogueActivitySchema,
  voiceActingActivitySchema,
  rolePlayActivitySchema,
  cultureActivitySchema,
]);

export type LessonActivityPayload = z.infer<typeof lessonActivitySchema>;

/**
 * Server-Only Answer Key schemas (stored strictly in content.questions.answer_key — F-08).
 * NEVER embed inside learner-visible lesson_activities.payload.
 */
export const fillBlankAnswerKeySchema = z
  .object({
    kind: z.literal('fill_blank'),
    blanks: z
      .array(
        z
          .object({
            index: z.number().int().min(0),
            accepted_variants: z
              .array(
                z
                  .object({
                    text_vi: z.string().min(1),
                    accent: accentSchema.optional(),
                  })
                  .strict()
              )
              .min(1),
          })
          .strict()
      )
      .min(1),
  })
  .strict();

export const sentenceOrderAnswerKeySchema = z
  .object({
    kind: z.literal('sentence_order'),
    accepted_sequences: z.array(z.array(z.string().min(1)).min(2)).min(1),
  })
  .strict();

export const serverQuestionAnswerKeySchema = z.discriminatedUnion('kind', [
  fillBlankAnswerKeySchema,
  sentenceOrderAnswerKeySchema,
]);

export type ServerQuestionAnswerKey = z.infer<typeof serverQuestionAnswerKeySchema>;

export type ActivityParseOutcome =
  | { supported: true; data: LessonActivityPayload }
  | { supported: false; reason: 'unsupported_version' | 'unsupported_type' | 'invalid_payload'; fallback: UnsupportedActivityFallback; issues?: z.ZodIssue[] };

/**
 * Safe runtime parser for Web & Android clients.
 * Never throws on unknown activity_type or newer schema_version; returns a typed fallback descriptor.
 */
export function parseActivitySafe(raw: unknown): ActivityParseOutcome {
  if (typeof raw !== 'object' || raw === null) {
    return {
      supported: false,
      reason: 'invalid_payload',
      fallback: {
        kind: 'unsupported_activity',
        activity_id: 'unknown',
        activity_type: 'unknown',
        schema_version: 0,
        message_en: 'This activity could not be loaded. Please continue to the next step.',
        skippable: true,
      },
    };
  }

  const record = raw as Record<string, unknown>;
  const id = typeof record['id'] === 'string' ? record['id'] : 'unknown';
  const activityType = typeof record['activity_type'] === 'string' ? record['activity_type'] : 'unknown';
  const schemaVersion = typeof record['schema_version'] === 'number' ? record['schema_version'] : 0;

  if (schemaVersion > SUPPORTED_ACTIVITY_SCHEMA_VERSION) {
    return {
      supported: false,
      reason: 'unsupported_version',
      fallback: {
        kind: 'unsupported_activity',
        activity_id: id,
        activity_type: activityType,
        schema_version: schemaVersion,
        message_en: 'Update Vietnamese4all to practice this newer activity version.',
        skippable: true,
      },
    };
  }

  const parsed = lessonActivitySchema.safeParse(raw);
  if (parsed.success) {
    return { supported: true, data: parsed.data };
  }

  const isUnknownType = parsed.error.issues.some((i) => i.code === 'invalid_union_discriminator');
  return {
    supported: false,
    reason: isUnknownType ? 'unsupported_type' : 'invalid_payload',
    issues: parsed.error.issues,
    fallback: {
      kind: 'unsupported_activity',
      activity_id: id,
      activity_type: activityType,
      schema_version: schemaVersion,
      message_en: isUnknownType
        ? 'Update Vietnamese4all to try this new activity type.'
        : 'This activity is temporarily unavailable. You can skip to continue.',
      skippable: true,
    },
  };
}
