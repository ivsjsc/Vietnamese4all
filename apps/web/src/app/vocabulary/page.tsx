'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { PILOT_LEVEL_CODES } from '@v4a/constants';
import type { PilotLevelCode } from '@v4a/shared-types';
import { PILOT_VOCABULARY } from '@/lib/pilot-curriculum';
import { AudioPlayerBar } from '@/components/AudioPlayerBar';

export default function VocabularyPage() {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<'ALL' | PilotLevelCode>('ALL');

  const items = PILOT_VOCABULARY.filter((item) => {
    const matchesLevel = level === 'ALL' || item.level === level;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.termNorth.toLowerCase().includes(q) ||
      (item.termSouth?.toLowerCase().includes(q) ?? false) ||
      item.meaningEn.toLowerCase().includes(q);
    return matchesLevel && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Vocabulary & Dialect Explorer</h1>
        <p className="mt-1 text-sm text-slate-600">
          Compare Northern (Hanoi) and Southern (Ho Chi Minh City) vocabulary side by side.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Vietnamese or English..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          />
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
          {(['ALL', ...PILOT_LEVEL_CODES] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                level === lvl ? 'bg-[#0F766E] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {lvl === 'ALL' ? 'All' : lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                  {item.level}
                </span>
                <span className="text-xs text-slate-400">{item.topicSlug}</span>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="rounded-lg bg-[#F0FDFA] p-3">
                  <span className="text-[10px] font-bold uppercase text-teal-800">Northern</span>
                  <p className="font-vi mt-0.5 text-lg font-bold text-slate-900">
                    {item.termNorth}
                  </p>
                </div>
                <div className="rounded-lg bg-amber-50 p-3">
                  <span className="text-[10px] font-bold uppercase text-amber-800">Southern</span>
                  <p className="font-vi mt-0.5 text-lg font-bold text-slate-900">
                    {item.termSouth ?? item.termNorth}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm font-semibold text-slate-900">{item.meaningEn}</p>
              <p className="font-vi mt-1 text-xs text-slate-600">{item.exampleViNorth}</p>
              <p className="text-xs italic text-slate-500">{item.exampleEn}</p>
              <p className="mt-2 text-[11px] font-medium text-teal-700">
                Tip: {item.pronunciationHint}
              </p>
            </div>

            <div className="mt-4">
              <AudioPlayerBar
                textNorth={item.termNorth}
                textSouth={item.termSouth ?? item.termNorth}
                compact
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
