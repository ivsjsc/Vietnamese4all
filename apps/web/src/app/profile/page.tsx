'use client';

import { PLAYBACK_SPEEDS } from '@v4a/constants';
import { useLearner } from '@/lib/learner-store';

export default function ProfilePage() {
  const {
    state,
    setDisplayName,
    setPreferredAccent,
    setAudioSpeed,
    setDailyGoalMinutes,
    setAiRecordingConsent,
    resetProgress,
  } = useLearner();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3.5">
        <img
          src="/logo.png"
          alt="Vietnamese4all app icon"
          width={48}
          height={48}
          className="h-12 w-12 shrink-0 rounded-2xl shadow-xs"
        />
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Profile & Preferences</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Customize your default Vietnamese accent, audio speed, and privacy settings.
          </p>
        </div>
      </div>

      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
            Display Name
          </label>
          <input
            type="text"
            value={state.displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
            Preferred Vietnamese Dialect
          </label>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPreferredAccent('north')}
              className={`rounded-xl border p-3 text-left transition ${
                state.preferredAccent === 'north'
                  ? 'border-[#0F766E] bg-[#F0FDFA]'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">Northern (Hanoi)</p>
              <p className="text-xs text-slate-500">Standard broadcast accent</p>
            </button>
            <button
              type="button"
              onClick={() => setPreferredAccent('south')}
              className={`rounded-xl border p-3 text-left transition ${
                state.preferredAccent === 'south'
                  ? 'border-[#D97706] bg-amber-50'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">Southern (Ho Chi Minh City)</p>
              <p className="text-xs text-slate-500">Warm southern everyday speech</p>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
            Default Audio Playback Speed
          </label>
          <div className="mt-2 flex gap-2">
            {PLAYBACK_SPEEDS.map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => setAudioSpeed(speed)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  state.audioSpeed === speed
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
            Daily Goal (Minutes)
          </label>
          <div className="mt-2 flex gap-2">
            {[5, 10, 15, 20].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setDailyGoalMinutes(mins)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  state.dailyGoalMinutes === mins
                    ? 'bg-[#0F766E] text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-start justify-between gap-4 border-t border-slate-100 pt-5">
          <div>
            <p className="text-sm font-bold text-slate-900">AI Speech Feedback Consent</p>
            <p className="text-xs text-slate-500">
              Opt-in only. Voice recordings are private by default and never sent to AI without your
              explicit consent.
            </p>
          </div>
          <input
            type="checkbox"
            checked={state.aiRecordingConsent}
            onChange={(e) => setAiRecordingConsent(e.target.checked)}
            className="mt-1 h-5 w-5 accent-[#0F766E]"
          />
        </div>

        <div className="border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={resetProgress}
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-red-100"
          >
            Reset Local Progress & Preferences
          </button>
        </div>
      </div>
    </div>
  );
}
