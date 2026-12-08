import { z } from 'zod';

/**
 * @v4a/api-contracts — Authoritative Edge Function DTOs and unified error contract.
 * Aligned with docs/architecture/api-architecture.md (TASK 002.2 remediated).
 *
 * SECURITY RULE (F-03, F-07):
 * Internal database RPCs (internal.award_xp_tx, internal.complete_lesson_tx, etc.)
 * are NEVER exported as public client API endpoints.
 */

const uuidSchema = z.string().uuid();
const accentSchema = z.enum(['north', 'south', 'neutral']);

export const API_ERROR_CODES = [
  'UNAUTHORIZED',
  'FORBIDDEN',
  'VALIDATION_ERROR',
  'NOT_FOUND',
  'CONFLICT',
  'IDEMPOTENCY_CONFLICT',
  'RATE_LIMITED',
  'QUOTA_EXCEEDED',
  'CONSENT_REQUIRED',
  'PROVIDER_UNAVAILABLE',
  'INTERNAL_ERROR',
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export const apiErrorResponseSchema = z
  .object({
    error: z
      .object({
        code: z.enum(API_ERROR_CODES),
        message: z.string().min(1),
        details: z.record(z.unknown()).optional(),
        request_id: z.string().min(1),
      })
      .strict(),
  })
  .strict();

export type ApiErrorResponse = z.infer<typeof apiErrorResponseSchema>;

export const idempotencyHeaderSchema = z
  .object({
    'Idempotency-Key': uuidSchema,
  })
  .strict();

/** 1. POST /functions/v1/record-activity-attempt (F-07) */
export const recordActivityAttemptRequestSchema = z
  .object({
    api_version: z.literal('1').default('1'),
    lesson_id: uuidSchema,
    activity_id: uuidSchema,
    schema_version: z.number().int().positive(),
    response_payload: z.record(z.unknown()),
    duration_ms: z.number().int().nonnegative().optional(),
    recording_id: uuidSchema.optional(),
  })
  .strict();

export const recordActivityAttemptResponseSchema = z
  .object({
    attempt_id: uuidSchema,
    attempt_number: z.number().int().positive(),
    is_correct: z.boolean().nullable(),
    score: z.number().int().nonnegative(),
    xp_awarded: z.number().int().nonnegative(),
    streak: z.object({
      current_streak: z.number().int().nonnegative(),
      longest_streak: z.number().int().nonnegative(),
    }),
  })
  .strict();

/** 2. POST /functions/v1/complete-lesson */
export const completeLessonRequestSchema = z
  .object({
    api_version: z.literal('1').default('1'),
    lesson_id: uuidSchema,
    lesson_version: z.number().int().positive(),
    session_id: uuidSchema.optional(),
    completed_activity_ids: z.array(uuidSchema).min(1),
  })
  .strict();

export const completeLessonResponseSchema = z
  .object({
    lesson_progress: z.object({
      lesson_id: uuidSchema,
      lesson_version: z.number().int().positive(),
      status: z.literal('completed'),
      score_pct: z.number().int().min(0).max(100).nullable(),
      completed_at: z.string().datetime(),
    }),
    xp_awarded: z.number().int().nonnegative(),
    streak: z.object({
      current_streak: z.number().int().nonnegative(),
      longest_streak: z.number().int().nonnegative(),
    }),
    newly_unlocked_badges: z.array(z.string()),
  })
  .strict();

/** 3. POST /functions/v1/submit-assessment (F-08 server-side grading) */
export const submitAssessmentRequestSchema = z
  .object({
    api_version: z.literal('1').default('1'),
    quiz_id: uuidSchema,
    answers: z
      .array(
        z
          .object({
            question_id: uuidSchema,
            selected_option_ids: z.array(uuidSchema).optional(),
            text_answers: z.array(z.string()).optional(),
            ordered_tokens: z.array(z.string()).optional(),
          })
          .strict()
      )
      .min(1),
  })
  .strict();

export const submitAssessmentResponseSchema = z
  .object({
    assessment_result_id: uuidSchema,
    score_pct: z.number().int().min(0).max(100),
    passed: z.boolean(),
    graded_items: z.array(
      z.object({
        question_id: uuidSchema,
        is_correct: z.boolean(),
        points_earned: z.number().int().nonnegative(),
        explanation_en: z.string().nullable(),
      })
    ),
    xp_awarded: z.number().int().nonnegative(),
  })
  .strict();

/** 4. POST /functions/v1/publish-content (admin / super_admin only) */
export const publishContentRequestSchema = z
  .object({
    api_version: z.literal('1').default('1'),
    entity_type: z.enum(['course', 'lesson']),
    entity_id: uuidSchema,
    target_status: z.enum(['review', 'approved', 'published', 'archived']),
    change_summary: z.string().min(1).max(500),
    rollback_to_version: z.number().int().positive().optional(),
  })
  .strict();

export const publishContentResponseSchema = z
  .object({
    entity_id: uuidSchema,
    status: z.enum(['draft', 'review', 'approved', 'published', 'archived']),
    current_version: z.number().int().positive(),
    published_at: z.string().datetime().nullable(),
  })
  .strict();

/** 5. POST /functions/v1/ai-conversation */
export const aiConversationRequestSchema = z
  .object({
    api_version: z.literal('1').default('1'),
    session_id: uuidSchema.optional(),
    lesson_id: uuidSchema.optional(),
    use_case: z.enum(['tutor', 'conversation', 'role_play']),
    user_message: z.string().min(1).max(600),
    preferred_accent: accentSchema.default('north'),
  })
  .strict();

/** 6. POST /functions/v1/speech-feedback (consent-gated) */
export const speechFeedbackRequestSchema = z
  .object({
    api_version: z.literal('1').default('1'),
    recording_id: uuidSchema,
    expected_text_vi: z.string().min(1).max(500).optional(),
    accent: accentSchema.default('north'),
  })
  .strict();

/** 7. POST /functions/v1/delete-user-data */
export const deleteUserDataRequestSchema = z
  .object({
    api_version: z.literal('1').default('1'),
    mode: z.enum(['recording', 'account']),
    recording_id: uuidSchema.optional(),
    confirmation_phrase: z.string().optional(),
  })
  .strict()
  .refine((v) => (v.mode === 'recording' ? Boolean(v.recording_id) : v.confirmation_phrase === 'DELETE MY ACCOUNT'), {
    message: 'Recording mode requires recording_id; account mode requires confirmation_phrase="DELETE MY ACCOUNT".',
  });

export const PUBLIC_EDGE_FUNCTIONS = [
  'record-activity-attempt',
  'complete-lesson',
  'submit-assessment',
  'publish-content',
  'ai-conversation',
  'speech-feedback',
  'delete-user-data',
] as const;
