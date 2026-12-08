import { z } from 'zod';
import type { VietnameseAccent } from '@v4a/shared-types';

/**
 * @v4a/ai-contracts — Provider-independent AI & Speech contracts (ADR-0007).
 * No provider SDKs (Gemini/OpenAI) or API keys may be imported here.
 */

export type AIProviderId = 'gemini' | 'openai' | 'mock';

export type AICapability =
  | 'tutor'
  | 'conversation'
  | 'stt'
  | 'pronunciation_feasibility'
  | 'role_play'
  | 'content_generation';

export interface AIProviderRequest {
  model: string;
  systemPrompt: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  jsonSchema: Record<string, unknown>;
  maxOutputTokens: number;
  temperature: number;
  timeoutMs: number;
}

export interface AIProviderRawResult {
  providerId: AIProviderId;
  model: string;
  rawText: string;
  parsedJson: unknown;
  tokensIn: number;
  tokensOut: number;
  latencyMs: number;
}

export interface AIProviderAdapter {
  readonly providerId: AIProviderId;
  generateStructuredTurn(req: AIProviderRequest): Promise<AIProviderRawResult>;
}

export interface SpeechProviderRequest {
  model: string;
  audioUrl: string;
  mimeType: string;
  expectedAccent: VietnameseAccent;
  timeoutMs: number;
}

export interface SpeechProviderRawResult {
  providerId: AIProviderId;
  model: string;
  transcript: string;
  confidence: number | null;
  latencyMs: number;
}

export interface SpeechProviderAdapter {
  readonly providerId: AIProviderId;
  transcribeAudio(req: SpeechProviderRequest): Promise<SpeechProviderRawResult>;
}

export const aiRetryPolicySchema = z
  .object({
    timeout_ms: z.number().int().min(1000).max(30_000).default(12_000),
    max_retries: z.number().int().min(0).max(2).default(1),
    backoff_ms: z.number().int().min(100).max(5000).default(500),
    refund_quota_on_5xx: z.literal(true).default(true),
  })
  .strict();

export const aiQuotaStatusSchema = z
  .object({
    turns_used: z.number().int().nonnegative(),
    turns_limit: z.number().int().positive(),
    stt_seconds_used: z.number().int().nonnegative(),
    stt_seconds_limit: z.number().int().positive(),
    reset_at: z.string().datetime(),
  })
  .strict();

export const aiConversationTurnResponseSchema = z
  .object({
    reply_vi: z.string().min(1),
    translation_en: z.string().min(1),
    dialect_used: z.enum(['north', 'south', 'neutral']),
    dialect_note_en: z.string().nullable(),
    feedback_en: z.string().nullable(),
    suggested_replies_vi: z.array(z.string().min(1)).max(3),
  })
  .strict();

/**
 * Speech-to-Text feedback schema.
 * Explicitly prohibits claiming accurate 6-tone acoustic grading from STT.
 */
export const speechFeedbackResultSchema = z
  .object({
    transcript_vi: z.string(),
    confidence: z.number().min(0).max(1).nullable(),
    guidance_notes_en: z.string().min(1),
    tone_grading_claimed: z.literal(false),
  })
  .strict();

export type AIConversationTurnResponse = z.infer<typeof aiConversationTurnResponseSchema>;
export type SpeechFeedbackResult = z.infer<typeof speechFeedbackResultSchema>;
