import {
  PILOT_LEVEL_CODES,
  SUPPORTED_ACTIVITY_SCHEMA_VERSION,
} from '@v4a/constants';

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health' || url.pathname === '/api/health/') {
      const supabaseConfigured = Boolean(
        env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      );

      return Response.json({
        status: 'ok',
        service: 'vietnamese4all-web',
        hosting: 'cloudflare-workers',
        activity_schema_version: SUPPORTED_ACTIVITY_SCHEMA_VERSION,
        pilot_levels: PILOT_LEVEL_CODES,
        supabase_connected: supabaseConfigured,
        mode: supabaseConfigured ? 'supabase' : 'staging-demo-local-persistence',
        timestamp: new Date().toISOString(),
      });
    }

    return env.ASSETS.fetch(request);
  },
};
