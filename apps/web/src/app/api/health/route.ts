import { NextResponse } from 'next/server';
import {
  PILOT_LEVEL_CODES,
  SUPPORTED_ACTIVITY_SCHEMA_VERSION,
} from '@v4a/constants';

export function GET() {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  return NextResponse.json({
    status: 'ok',
    service: 'vietnamese4all-web',
    hosting: 'vercel',
    activity_schema_version: SUPPORTED_ACTIVITY_SCHEMA_VERSION,
    pilot_levels: PILOT_LEVEL_CODES,
    supabase_connected: supabaseConfigured,
    mode: supabaseConfigured ? 'supabase' : 'staging-demo-local-persistence',
    timestamp: new Date().toISOString(),
  });
}
