import { describe, expect, it } from 'vitest';
import {
  aiConversationTurnResponseSchema,
  aiRetryPolicySchema,
  speechFeedbackResultSchema,
} from './index';

describe('@v4a/ai-contracts', () => {
  it('enforces tone_grading_claimed: false on STT feedback (pedagogical honesty)', () => {
    const valid = speechFeedbackResultSchema.safeParse({
      transcript_vi: 'Xin chào',
      confidence: 0.91,
      guidance_notes_en: 'Replay your recording and compare your rising/falling pitch with the native speaker.',
      tone_grading_claimed: false,
    });
    expect(valid.success).toBe(true);

    const dishonest = speechFeedbackResultSchema.safeParse({
      transcript_vi: 'Xin chào',
      confidence: 0.91,
      guidance_notes_en: 'Perfect 6 tones!',
      tone_grading_claimed: true,
    });
    expect(dishonest.success).toBe(false);
  });

  it('validates structured AI conversation turn and retry policy', () => {
    const turn = aiConversationTurnResponseSchema.safeParse({
      reply_vi: 'Chào bạn! Bạn muốn uống gì?',
      translation_en: 'Hello! What would you like to drink?',
      dialect_used: 'north',
      dialect_note_en: null,
      feedback_en: 'Great polite greeting!',
      suggested_replies_vi: ['Cho tôi cà phê sữa đá.', 'Tôi muốn trà đá.'],
    });
    expect(turn.success).toBe(true);

    const retry = aiRetryPolicySchema.parse({});
    expect(retry.refund_quota_on_5xx).toBe(true);
    expect(retry.timeout_ms).toBe(12_000);
  });
});
