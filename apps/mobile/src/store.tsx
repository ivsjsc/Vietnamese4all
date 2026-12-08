import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import type { VietnameseAccent } from '@v4a/shared-types';

export interface XpEntry {
  id: string;
  source: string;
  amount: number;
  createdAt: string;
}

export interface MobileLearnerState {
  displayName: string;
  preferredAccent: VietnameseAccent;
  audioSpeed: number;
  dailyGoalMinutes: number;
  aiRecordingConsent: boolean;
  xpTotal: number;
  streakDays: number;
  completedLessons: string[];
  xpLedger: XpEntry[];
}

const DEFAULT_STATE: MobileLearnerState = {
  displayName: 'Learner',
  preferredAccent: 'north',
  audioSpeed: 1.0,
  dailyGoalMinutes: 10,
  aiRecordingConsent: false,
  xpTotal: 0,
  streakDays: 1,
  completedLessons: [],
  xpLedger: [],
};

const STORE_KEY = 'v4a_mobile_learner_v1';

interface MobileLearnerContextValue {
  state: MobileLearnerState;
  setPreferredAccent: (accent: VietnameseAccent) => void;
  setAudioSpeed: (speed: number) => void;
  setDailyGoalMinutes: (mins: number) => void;
  setAiRecordingConsent: (consent: boolean) => void;
  setDisplayName: (name: string) => void;
  completeLesson: (slug: string, xpReward: number, title: string) => void;
  resetAllData: () => Promise<void>;
}

const MobileLearnerContext = createContext<MobileLearnerContextValue | null>(null);

export function MobileLearnerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<MobileLearnerState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(STORE_KEY);
        if (raw && active) {
          const parsed = JSON.parse(raw) as Partial<MobileLearnerState>;
          setState((prev) => ({ ...prev, ...parsed }));
        }
      } catch {
        // fallback cleanly if SecureStore is unavailable on web preview
      } finally {
        if (active) setHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    (async () => {
      try {
        await SecureStore.setItemAsync(STORE_KEY, JSON.stringify(state));
      } catch {
        // ignore storage write failure
      }
    })();
  }, [state, hydrated]);

  const setPreferredAccent = (preferredAccent: VietnameseAccent) =>
    setState((s) => ({ ...s, preferredAccent }));

  const setAudioSpeed = (audioSpeed: number) =>
    setState((s) => ({ ...s, audioSpeed }));

  const setDailyGoalMinutes = (dailyGoalMinutes: number) =>
    setState((s) => ({ ...s, dailyGoalMinutes }));

  const setAiRecordingConsent = (aiRecordingConsent: boolean) =>
    setState((s) => ({ ...s, aiRecordingConsent }));

  const setDisplayName = (displayName: string) =>
    setState((s) => ({ ...s, displayName }));

  const completeLesson = (slug: string, xpReward: number, title: string) => {
    setState((s) => {
      const already = s.completedLessons.includes(slug);
      const earned = already ? Math.round(xpReward * 0.4) : xpReward;
      return {
        ...s,
        xpTotal: s.xpTotal + earned,
        completedLessons: already ? s.completedLessons : [...s.completedLessons, slug],
        xpLedger: [
          {
            id: `${slug}-${Date.now()}`,
            source: already ? `Review: ${title}` : `Completed: ${title}`,
            amount: earned,
            createdAt: new Date().toISOString(),
          },
          ...s.xpLedger.slice(0, 19),
        ],
      };
    });
  };

  const resetAllData = async () => {
    setState(DEFAULT_STATE);
    try {
      await SecureStore.deleteItemAsync(STORE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <MobileLearnerContext.Provider
      value={{
        state,
        setPreferredAccent,
        setAudioSpeed,
        setDailyGoalMinutes,
        setAiRecordingConsent,
        setDisplayName,
        completeLesson,
        resetAllData,
      }}
    >
      {children}
    </MobileLearnerContext.Provider>
  );
}

export function useMobileLearner() {
  const ctx = useContext(MobileLearnerContext);
  if (!ctx) throw new Error('useMobileLearner must be used within MobileLearnerProvider');
  return ctx;
}
