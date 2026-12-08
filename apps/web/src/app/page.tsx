import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Globe,
  Headphones,
  Mic,
  ShieldCheck,
} from 'lucide-react';
import { FOUNDATIONAL_TOPICS, PILOT_LEVEL_CODES } from '@v4a/constants';
import { AudioPlayerBar } from '@/components/AudioPlayerBar';
import { PILOT_LESSONS } from '@/lib/pilot-curriculum';

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="overflow-hidden rounded-3xl border border-teal-100 bg-gradient-to-br from-[#F0FDFA] via-white to-amber-50/50 p-8 shadow-xs sm:p-12">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white py-1 pl-1.5 pr-3 text-xs font-semibold text-[#0F766E] shadow-xs ring-1 ring-teal-200/80">
              <img
                src="/logo.png"
                alt=""
                width={20}
                height={20}
                className="h-5 w-5 rounded-md"
              />
              IVS Academy · Pilot A0–A2 Web Platform
            </span>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Speak real Vietnamese from{' '}
              <span className="text-[#0F766E]">Day One</span>
            </h1>

            <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
              English-first guidance, authentic <strong>Northern (Hanoi)</strong> and{' '}
              <strong>Southern (Ho Chi Minh City)</strong> accent comparisons, voice shadowing, and
              practical everyday dialogues.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/learn"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d5e58]"
              >
                Start Learning Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/learn/lesson/a0-greetings-hello-and-politeness"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                Try A0 Demo Lesson
              </Link>
            </div>
          </div>

          {/* Interactive North vs South Sample Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                Live Dialect Comparison
              </span>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                0.75x · 1.0x · 1.25x
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-teal-100 bg-[#F0FDFA]/70 p-4">
                <span className="text-[11px] font-bold uppercase text-teal-800">
                  Northern (Hanoi)
                </span>
                <p className="font-vi mt-1 text-xl font-bold text-slate-900">
                  Chào bạn nhé!
                </p>
                <p className="mt-1 text-xs text-slate-600">&ldquo;Hi friend!&rdquo; (warm)</p>
              </div>

              <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-4">
                <span className="text-[11px] font-bold uppercase text-amber-800">
                  Southern (HCMC)
                </span>
                <p className="font-vi mt-1 text-xl font-bold text-slate-900">
                  Chào bạn nha!
                </p>
                <p className="mt-1 text-xs text-slate-600">&ldquo;Hi friend!&rdquo; (friendly)</p>
              </div>
            </div>

            <div className="mt-4">
              <AudioPlayerBar textNorth="Chào bạn nhé!" textSouth="Chào bạn nha!" />
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E]">
            <Headphones className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900">North & South Dialects</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Every phrase explicitly labels Northern or Southern pronunciation with speed controls
            and regional vocabulary notes.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
            <Mic className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900">
            Shadowing & Voice Acting
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Practice real café orders and street conversations with private browser recording and
            Listen–Record–Compare.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900">
            Structured & Honest Pedagogy
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Strict Vietnamese diacritic checking that accepts both regional variants, backed by
            versioned Zod content schemas.
          </p>
        </div>
      </section>

      {/* Featured Pilot Lessons */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Pilot Lessons Ready to Try</h2>
            <p className="text-sm text-slate-600">
              Interactive lessons across {PILOT_LEVEL_CODES.join(', ')} levels.
            </p>
          </div>
          <Link
            href="/learn"
            className="text-sm font-semibold text-[#0F766E] hover:underline"
          >
            View all →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {PILOT_LESSONS.map((lesson) => (
            <Link
              key={lesson.slug}
              href={`/learn/lesson/${lesson.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-teal-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                    {lesson.level}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    ~{lesson.estimatedMinutes} min · +{lesson.xpReward} XP
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-[#0F766E]">
                  {lesson.titleEn}
                </h3>
                <p className="font-vi mt-0.5 text-sm font-medium text-teal-700">
                  {lesson.titleVi}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {lesson.descriptionEn}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E]">
                Start lesson <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 12 Foundational Curriculum Topics */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2 text-teal-700">
          <Globe className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Curriculum Blueprint</span>
        </div>
        <h2 className="mt-2 text-xl font-bold text-slate-900">
          12 Foundational Real-Life Topics
        </h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FOUNDATIONAL_TOPICS.map((topic) => (
            <div
              key={topic.slug}
              className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-[#0F766E] ring-1 ring-slate-200">
                {topic.number}
              </span>
              <span className="text-sm font-medium text-slate-800">{topic.title_en}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
            Powered by shared @v4a/* TypeScript packages & Zod activity contracts
          </span>
          <Link href="/admin" className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline">
            <BookOpen className="h-3.5 w-3.5" />
            Open CMS Preview
          </Link>
        </div>
      </section>
    </div>
  );
}
