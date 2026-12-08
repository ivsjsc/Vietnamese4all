/**
 * @v4a/shared-types — Canonical domain types and enums for Vietnamese4all.
 * Aligned with docs/architecture/database-architecture.md (10 domains / 41 tables)
 * and docs/architecture/authentication-rbac.md.
 */

export type AppRole =
  | 'student'
  | 'teacher'
  | 'content_editor'
  | 'admin'
  | 'super_admin';

export type ContentStatus =
  | 'draft'
  | 'review'
  | 'approved'
  | 'published'
  | 'archived';

export type VietnameseAccent = 'north' | 'south' | 'neutral';

export type LevelCode = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type PilotLevelCode = 'A0' | 'A1' | 'A2';

export type ActivityType =
  | 'vocabulary'
  | 'flashcard'
  | 'listening'
  | 'multiple_choice'
  | 'fill_blank'
  | 'sentence_order'
  | 'matching'
  | 'shadowing'
  | 'voice_recording'
  | 'dialogue'
  | 'voice_acting'
  | 'role_play'
  | 'culture';

export type LessonProgressStatus = 'not_started' | 'in_progress' | 'completed';

export type XpSourceType =
  | 'lesson_complete'
  | 'quiz_pass'
  | 'speaking_practice'
  | 'streak_bonus';

export type AiUseCase = 'tutor' | 'conversation' | 'role_play';

export type PlatformType = 'web' | 'android';

export interface UserProfile {
  id: string;
  display_name: string | null;
  avatar_path: string | null;
  native_locale: string;
  onboarding_completed: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  user_id: string;
  ui_locale: string;
  preferred_accent: VietnameseAccent;
  daily_goal_minutes: number;
  audio_speed: number;
  ai_recording_consent: boolean;
  consent_updated_at: string | null;
}

export interface AudioAssetMetadata {
  id: string;
  language_code: string;
  accent: VietnameseAccent;
  speaker_id: string;
  duration_ms: number;
  mime_type: string;
  transcript: string;
  recording_source: string;
  license_type: string;
  version: number;
  storage_bucket: string;
  storage_path: string;
}

export interface DialectAudioPair {
  north?: AudioAssetMetadata | null;
  south?: AudioAssetMetadata | null;
  neutral?: AudioAssetMetadata | null;
}

export interface LessonProgressRecord {
  id: string;
  user_id: string;
  lesson_id: string;
  lesson_version: number;
  status: LessonProgressStatus;
  score_pct: number | null;
  completed_at: string | null;
  last_activity_id: string | null;
}

export interface StreakRecord {
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
  timezone: string;
}

export interface UnsupportedActivityFallback {
  readonly kind: 'unsupported_activity';
  readonly activity_id: string;
  readonly activity_type: string;
  readonly schema_version: number;
  readonly message_en: string;
  readonly skippable: true;
}
