'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import { lessonActivitySchema } from '@v4a/schemas';
import { PILOT_LESSONS } from '@/lib/pilot-curriculum';

const SAMPLE_ACTIVITY_JSON = JSON.stringify(PILOT_LESSONS[0]?.activities[0], null, 2);

export default function AdminCmsPage() {
  const [rawJson, setRawJson] = useState(SAMPLE_ACTIVITY_JSON);

  const validation = useMemo(() => {
    try {
      const parsed = JSON.parse(rawJson);
      const result = lessonActivitySchema.safeParse(parsed);
      if (result.success) {
        return { ok: true as const, type: result.data.activity_type, version: result.data.schema_version };
      }
      return {
        ok: false as const,
        errors: result.error.issues.map((i) => `${i.path.join('.') || 'root'}: ${i.message}`),
      };
    } catch (err) {
      return {
        ok: false as const,
        errors: [err instanceof Error ? err.message : 'Invalid JSON syntax'],
      };
    }
  }, [rawJson]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            <ShieldCheck className="h-4 w-4" />
            CMS / Admin Preview (Staging)
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Curriculum & Activity Schema Workbench
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Validates lesson activity payloads live against <code>@v4a/schemas</code> before
            publishing.
          </p>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
          Workflow: draft → review → approved → published
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Curriculum Tree */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">Pilot Curriculum Inventory</h2>
          <div className="mt-4 space-y-3">
            {PILOT_LESSONS.map((lesson) => (
              <div
                key={lesson.slug}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-teal-100 px-2 py-0.5 text-xs font-bold text-teal-800">
                    {lesson.level}
                  </span>
                  <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                    staging_ready
                  </span>
                </div>
                <p className="mt-2 text-sm font-bold text-slate-900">{lesson.titleEn}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {lesson.activities.length} activities · Slug: <code>{lesson.slug}</code>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Live Zod Validator */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Live Activity Schema Validator
            </h2>
            {validation.ok ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-[#15803D]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Valid ({validation.type} v{validation.version})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-[#B91C1C]">
                <XCircle className="h-3.5 w-3.5" />
                Schema Error
              </span>
            )}
          </div>

          <textarea
            value={rawJson}
            onChange={(e) => setRawJson(e.target.value)}
            rows={16}
            spellCheck={false}
            className="mt-3 w-full rounded-xl border border-slate-300 bg-slate-950 p-4 font-mono text-xs text-teal-200 focus:border-[#0F766E] focus:outline-none"
          />

          {!validation.ok && (
            <ul className="mt-3 space-y-1 rounded-xl bg-red-50 p-3 text-xs text-[#B91C1C]">
              {validation.errors.map((err, i) => (
                <li key={i}>• {err}</li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
