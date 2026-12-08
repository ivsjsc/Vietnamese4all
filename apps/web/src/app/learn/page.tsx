'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock, Flame, Sparkles, Trophy } from 'lucide-react';
import { PILOT_LEVEL_CODES } from '@v4a/constants';
import type { PilotLevelCode } from '@v4a/shared-types';
import { PILOT_LESSONS } from '@/lib/pilot-curriculum';
import { useLearner } from '@/lib/learner-store';

export default function LearnPage() {
  const { state } = useLearner();
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | PilotLevelCode>('ALL');

  const filteredLessons =
    selectedLevel === 'ALL'
      ? PILOT_LESSONS
      : PILOT_LESSONS.filter((l) => l.level === selectedLevel);

  const nextLesson =
    PILOT_LESSONS.find((l) => !state.completedLessons.includes(l.slug)) ?? PILOT_LESSONS[0];

  return (
    <div className="space-y-8">
      {/* Student Dashboard Hero */}
      <section className="rounded-2xl border border-teal-100 bg-gradient-to-r from-[#0F766E] to-teal-800 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-200">
              Welcome back, {state.displayName}
            </p>
            <h1 className="text-2xl font-bold sm:text-3xl">
              {nextLesson ? `Continue: ${nextLesson.titleEn}` : 'All Pilot Lessons Completed!'}
            </h1>
            {nextLesson && (
              <p className="font-vi text-sm text-teal-100">{nextLesson.titleVi}</p>
            )}
            {nextLesson && (
              <div className="pt-2">
                <Link
                  href={`/learn/lesson/${nextLesson.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0F766E] shadow-xs transition hover:bg-teal-50"
                >
                  Resume Lesson
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-xs">
              <Flame className="mx-auto h-5 w-5 text-amber-300" />
              <p className="mt-1 text-xl font-bold">{state.streakDays}</p>
              <p className="text-[11px] text-teal-100">Day Streak</p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-xs">
              <Sparkles className="mx-auto h-5 w-5 text-amber-300" />
              <p className="mt-1 text-xl font-bold">{state.xpTotal}</p>
              <p className="text-[11px] text-teal-100">Total XP</p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur-xs">
              <Trophy className="mx-auto h-5 w-5 text-amber-300" />
              <p className="mt-1 text-xl font-bold">
                {state.completedLessons.length}/{PILOT_LESSONS.length}
              </p>
              <p className="text-[11px] text-teal-100">Completed</p>
            </div>
          </div>
        </div>
      </section>

      {/* Level Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-900">Pilot Curriculum</h2>
        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
          {(['ALL', ...PILOT_LEVEL_CODES] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setSelectedLevel(lvl)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                selectedLevel === lvl
                  ? 'bg-[#0F766E] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {lvl === 'ALL' ? 'All Levels' : lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Lesson Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredLessons.map((lesson) => {
          const isDone = state.completedLessons.includes(lesson.slug);
          return (
            <Link
              key={lesson.slug}
              href={`/learn/lesson/${lesson.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-teal-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                    {lesson.level} · Topic {lesson.topicNumber}
                  </span>
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D]">
                      <CheckCircle2 className="h-4 w-4" />
                      Completed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      {lesson.estimatedMinutes}m
                    </span>
                  )}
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

                <ul className="mt-3 space-y-1 text-xs text-slate-500">
                  {lesson.objectives.slice(0, 2).map((obj) => (
                    <li key={obj} className="flex items-start gap-1.5">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-[#D97706]">+{lesson.xpReward} XP</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E]">
                  {isDone ? 'Review Lesson' : 'Start Lesson'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
