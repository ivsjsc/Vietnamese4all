'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { VietnameseAccent } from '@v4a/shared-types';

export interface XpLedgerItem {
  id: string;
  source: string;
  amount: number;
  createdAt: string;
}

export interface LearnerState {
  displayName: string;
  preferredAccent: VietnameseAccent;
  audioSpeed: number;
  dailyGoalMinutes: number;
  aiRecordingConsent: boolean;
  xpTotal: number;
  streakDays: number;
  completedLessons: string[];
  xpLedger: XpLedgerItem[];
}

const DEFAULT_STATE: LearnerState = {
  displayName: 'Guest Learner',
  preferredAccent: 'north',
  audioSpeed: 1.0,
  dailyGoalMinutes: 10,
  aiRecordingConsent: false,
  xpTotal: 0,
  streakDays: 1,
  completedLessons: [],
  xpLedger: [],
};

const STORAGE_KEY = 'v4a_learner_state_v1';

interface LearnerContextValue {
  state: LearnerState;
  setPreferredAccent: (accent: VietnameseAccent) => void;
  setAudioSpeed: (speed: number) => void;
  setDailyGoalMinutes: (minutes: number) => void;
  setAiRecordingConsent: (consent: boolean) => void;
  setDisplayName: (name: string) => void;
  completeLesson: (slug: string, xpReward: number, lessonTitle: string) => void;
  resetProgress: () => void;
}

const LearnerContext = createContext<LearnerContextValue | null>(null);

export function LearnerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LearnerState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<LearnerState>;
        setState((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // ignore malformed localStorage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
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

  const completeLesson = (slug: string, xpReward: number, lessonTitle: string) => {
    setState((s) => {
      const alreadyCompleted = s.completedLessons.includes(slug);
      const awarded = alreadyCompleted ? Math.round(xpReward * 0.4) : xpReward;
      return {
        ...s,
        xpTotal: s.xpTotal + awarded,
        completedLessons: alreadyCompleted ? s.completedLessons : [...s.completedLessons, slug],
        xpLedger: [
          {
            id: `${slug}-${Date.now()}`,
            source: alreadyCompleted ? `Review: ${lessonTitle}` : `Completed: ${lessonTitle}`,
            amount: awarded,
            createdAt: new Date().toISOString(),
          },
          ...s.xpLedger.slice(0, 29),
        ],
      };
    });
  };

  const resetProgress = () => {
    setState(DEFAULT_STATE);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  };

  return (
    <LearnerContext.Provider
      value={{
        state,
        setPreferredAccent,
        setAudioSpeed,
        setDailyGoalMinutes,
        setAiRecordingConsent,
        setDisplayName,
        completeLesson,
        resetProgress,
      }}
    >
      {children}
    </LearnerContext.Provider>
  );
}

export function useLearner() {
  const ctx = useContext(LearnerContext);
  if (!ctx) throw new Error('useLearner must be used inside LearnerProvider');
  return ctx;
}
