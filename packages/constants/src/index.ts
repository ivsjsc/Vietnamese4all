import type { ActivityType, LevelCode, PilotLevelCode, VietnameseAccent } from '@v4a/shared-types';

/** All 7 CEFR-inspired internal reference levels (not official CEFR certification). */
export const LEVEL_CODES: readonly LevelCode[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

/** Pilot-bounded levels per ADR-0008. */
export const PILOT_LEVEL_CODES: readonly PilotLevelCode[] = ['A0', 'A1', 'A2'] as const;

export const VIETNAMESE_ACCENTS: readonly VietnameseAccent[] = ['north', 'south', 'neutral'] as const;

/** All 13 approved Activity Engine types. */
export const ACTIVITY_TYPES: readonly ActivityType[] = [
  'vocabulary',
  'flashcard',
  'listening',
  'multiple_choice',
  'fill_blank',
  'sentence_order',
  'matching',
  'shadowing',
  'voice_recording',
  'dialogue',
  'voice_acting',
  'role_play',
  'culture',
] as const;

export const SUPPORTED_ACTIVITY_SCHEMA_VERSION = 1 as const;

/** 12 foundational curriculum topics (Blueprint Section 4). */
export const FOUNDATIONAL_TOPICS = [
  { number: 1, slug: 'alphabet-sounds', title_en: 'Alphabet & Vietnamese Sounds' },
  { number: 2, slug: 'greetings-introductions', title_en: 'Greetings & Introductions' },
  { number: 3, slug: 'numbers-dates-time', title_en: 'Numbers, Dates & Time' },
  { number: 4, slug: 'family-relationships', title_en: 'Family & Relationships' },
  { number: 5, slug: 'food-drinks', title_en: 'Food & Drinks' },
  { number: 6, slug: 'shopping-money', title_en: 'Shopping & Money' },
  { number: 7, slug: 'transportation-directions', title_en: 'Transportation & Directions' },
  { number: 8, slug: 'home-daily-activities', title_en: 'Home & Daily Activities' },
  { number: 9, slug: 'work-business', title_en: 'Work & Business' },
  { number: 10, slug: 'health-emergencies', title_en: 'Health & Emergencies' },
  { number: 11, slug: 'travel-tourism', title_en: 'Travel & Tourism' },
  { number: 12, slug: 'culture-social-etiquette', title_en: 'Vietnamese Culture & Social Etiquette' },
] as const;

/** Canonical audio & recording limits (F-05 reconciled: 120s hard ceiling). */
export const MIN_RECORDING_MS = 500 as const;
export const MAX_RECORDING_MS = 120_000 as const;
export const MAX_RECORDING_BYTES = 10_485_760 as const; // 10 MB
export const MAX_LESSON_AUDIO_BYTES = 15_728_640 as const; // 15 MB

export const ALLOWED_RECORDING_MIME_TYPES = [
  'audio/webm',
  'audio/mp4',
  'audio/m4a',
  'audio/ogg',
] as const;

export const ALLOWED_LESSON_AUDIO_MIME_TYPES = [
  'audio/mpeg',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
] as const;

export const PLAYBACK_SPEEDS = [0.75, 1.0, 1.25] as const;

/** Signed URL lifetimes (Security Architecture §2). */
export const SIGNED_URL_PLAYBACK_TTL_SECONDS = 900 as const; // 15 min
export const SIGNED_URL_STT_TTL_SECONDS = 120 as const; // 2 min internal

/** Server-authoritative XP award defaults (Gamification §3.1). */
export const XP_AWARD_SCHEDULE = {
  lesson_complete: 25,
  quiz_pass: 15,
  speaking_practice: 10,
  streak_bonus_7d: 20,
  streak_bonus_30d: 50,
  max_single_tx: 500,
} as const;

/** Default Pilot AI & Speech quota limits (AI Architecture §3). */
export const AI_DEFAULT_QUOTAS = {
  max_turns_per_day: 20,
  max_stt_seconds_per_day: 300,
  max_requests_per_minute: 10,
  max_input_chars: 600,
  max_output_tokens: 350,
  provider_timeout_ms: 12_000,
} as const;

export const STORAGE_BUCKETS = {
  AUDIO_LESSONS: 'audio-lessons',
  COURSE_MEDIA: 'course-media',
  AVATARS: 'avatars',
  USER_RECORDINGS: 'user-recordings',
  ADMIN_ASSETS: 'admin-assets',
  EXPORTS: 'exports',
} as const;
