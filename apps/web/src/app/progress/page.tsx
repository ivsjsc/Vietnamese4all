'use client';

import Link from 'next/link';
import { Award, CheckCircle2, Flame, Sparkles, Trophy } from 'lucide-react';
import { useLearner } from '@/lib/learner-store';
import { PILOT_LESSONS } from '@/lib/pilot-curriculum';

const BADGES = [
  {
    id: 'first-lesson',
    title: 'First Step (Bước Đầu)',
    description: 'Complete your first Vietnamese lesson.',
    unlocked: (completed: number) => completed >= 1,
  },
  {
    id: 'pilot-explorer',
    title: 'Pilot Explorer',
    description: 'Complete all 3 Pilot A0–A2 demo lessons.',
    unlocked: (completed: number) => completed >= PILOT_LESSONS.length,
  },
  {
    id: 'xp-starter',
    title: '50 XP Milestone',
    description: 'Earn at least 50 XP across lessons and reviews.',
    unlocked: (_completed: number, xp: number) => xp >= 50,
  },
];

export default function ProgressPage() {
  const { state } = useLearner();
  const completionPct = Math.round((state.completedLessons.length / PILOT_LESSONS.length) * 100);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Your Progress & XP Ledger</h1>
        <p className="mt-1 text-sm text-slate-600">
          Track lesson mastery, daily streak, and earned milestones.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-amber-600">
            <Flame className="h-5 w-5" />
            <span className="text-xs font-bold uppercase">Current Streak</span>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{state.streakDays} day</p>
          <p className="mt-1 text-xs text-slate-500">
            Daily goal: {state.dailyGoalMinutes} minutes
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-[#0F766E]">
            <Sparkles className="h-5 w-5" />
            <span className="text-xs font-bold uppercase">Total XP</span>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{state.xpTotal} XP</p>
          <p className="mt-1 text-xs text-slate-500">Server-authoritative XP schedule ready</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-[#15803D]">
            <Trophy className="h-5 w-5" />
            <span className="text-xs font-bold uppercase">Pilot Mastery</span>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{completionPct}%</p>
          <p className="mt-1 text-xs text-slate-500">
            {state.completedLessons.length} of {PILOT_LESSONS.length} lessons completed
          </p>
        </div>
      </div>

      {/* Badges */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Badges</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {BADGES.map((badge) => {
            const isUnlocked = badge.unlocked(state.completedLessons.length, state.xpTotal);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-5 ${
                  isUnlocked
                    ? 'border-teal-200 bg-[#F0FDFA]'
                    : 'border-slate-200 bg-white opacity-60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Award
                    className={`h-6 w-6 ${isUnlocked ? 'text-[#0F766E]' : 'text-slate-400'}`}
                  />
                  {isUnlocked && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Unlocked
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900">{badge.title}</h3>
                <p className="mt-1 text-xs text-slate-600">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* XP Ledger */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">Recent XP Activity</h2>
        {state.xpLedger.length === 0 ? (
          <div className="mt-4 rounded-xl bg-slate-50 p-6 text-center">
            <p className="text-sm text-slate-600">No XP recorded yet.</p>
            <Link
              href="/learn"
              className="mt-3 inline-flex rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0d5e58]"
            >
              Complete Your First Lesson
            </Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {state.xpLedger.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-900">{entry.source}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(entry.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                  +{entry.amount} XP
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
