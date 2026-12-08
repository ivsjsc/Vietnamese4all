import { describe, expect, it } from 'vitest';
import {
  PUBLIC_EDGE_FUNCTIONS,
  apiErrorResponseSchema,
  deleteUserDataRequestSchema,
  recordActivityAttemptRequestSchema,
} from './index';

const U1 = '11111111-1111-4111-8111-111111111111';
const U2 = '22222222-2222-4222-8222-222222222222';

describe('@v4a/api-contracts', () => {
  it('never exposes internal award-xp as a public client Edge Function (F-03, F-07)', () => {
    expect(PUBLIC_EDGE_FUNCTIONS).toContain('record-activity-attempt');
    expect(PUBLIC_EDGE_FUNCTIONS as readonly string[]).not.toContain('award-xp');
  });

  it('validates record-activity-attempt request contract', () => {
    const valid = recordActivityAttemptRequestSchema.safeParse({
      lesson_id: U1,
      activity_id: U2,
      schema_version: 1,
      response_payload: { completed: true },
      duration_ms: 4500,
    });
    expect(valid.success).toBe(true);

    const invalid = recordActivityAttemptRequestSchema.safeParse({
      lesson_id: 'not-a-uuid',
      activity_id: U2,
      schema_version: 0,
      response_payload: {},
    });
    expect(invalid.success).toBe(false);
  });

  it('enforces delete-user-data confirmation phrase for account deletion', () => {
    expect(deleteUserDataRequestSchema.safeParse({ mode: 'account', confirmation_phrase: 'yes' }).success).toBe(false);
    expect(deleteUserDataRequestSchema.safeParse({ mode: 'account', confirmation_phrase: 'DELETE MY ACCOUNT' }).success).toBe(true);
    expect(deleteUserDataRequestSchema.safeParse({ mode: 'recording', recording_id: U1 }).success).toBe(true);
  });

  it('validates unified error response model', () => {
    const parsed = apiErrorResponseSchema.safeParse({
      error: { code: 'QUOTA_EXCEEDED', message: 'Daily limit reached.', request_id: 'req_123' },
    });
    expect(parsed.success).toBe(true);
  });
});
