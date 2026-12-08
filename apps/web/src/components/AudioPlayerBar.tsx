'use client';

import { useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { PLAYBACK_SPEEDS } from '@v4a/constants';
import type { VietnameseAccent } from '@v4a/shared-types';
import { speakVietnamese, stopVietnameseSpeech } from '@/lib/speech';
import { useLearner } from '@/lib/learner-store';

interface AudioPlayerBarProps {
  textNorth: string;
  textSouth?: string;
  compact?: boolean;
}

export function DialectBadge({ accent }: { accent: VietnameseAccent }) {
  const isSouth = accent === 'south';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        isSouth
          ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
          : 'bg-teal-50 text-teal-800 ring-1 ring-teal-200'
      }`}
    >
      {isSouth ? 'Southern (HCMC)' : 'Northern (Hanoi)'}
    </span>
  );
}

export function AudioPlayerBar({ textNorth, textSouth, compact = false }: AudioPlayerBarProps) {
  const { state, setAudioSpeed } = useLearner();
  const [playingAccent, setPlayingAccent] = useState<VietnameseAccent | null>(null);

  const handlePlay = (accent: VietnameseAccent) => {
    if (playingAccent === accent) {
      stopVietnameseSpeech();
      setPlayingAccent(null);
      return;
    }
    const text = accent === 'south' && textSouth ? textSouth : textNorth;
    setPlayingAccent(accent);
    speakVietnamese(text, {
      speed: state.audioSpeed,
      accent,
      onEnd: () => setPlayingAccent(null),
    });
  };

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 ${
        compact ? 'px-3 py-2' : 'px-4 py-3'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handlePlay('north')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            playingAccent === 'north'
              ? 'bg-[#0F766E] text-white'
              : 'bg-white text-teal-800 ring-1 ring-teal-200 hover:bg-teal-50'
          }`}
        >
          {playingAccent === 'north' ? (
            <Square className="h-3.5 w-3.5 fill-current" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
          North (Hanoi)
        </button>

        <button
          type="button"
          onClick={() => handlePlay('south')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            playingAccent === 'south'
              ? 'bg-[#D97706] text-white'
              : 'bg-white text-amber-800 ring-1 ring-amber-200 hover:bg-amber-50'
          }`}
        >
          {playingAccent === 'south' ? (
            <Square className="h-3.5 w-3.5 fill-current" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
          South (HCMC)
        </button>
      </div>

      <div className="flex items-center gap-1">
        <span className="mr-1 text-[11px] font-medium text-slate-500">Speed</span>
        {PLAYBACK_SPEEDS.map((speed) => (
          <button
            key={speed}
            type="button"
            onClick={() => setAudioSpeed(speed)}
            className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
              state.audioSpeed === speed
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
            }`}
          >
            {speed}x
          </button>
        ))}
      </div>
    </div>
  );
}
