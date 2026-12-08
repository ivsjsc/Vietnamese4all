'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  Info,
  Mic,
  RefreshCw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  calculateLessonCompletionPct,
  gradeServerAnswerKey,
  resolveActivityForClient,
} from '@v4a/content-engine';
import type { LessonActivityPayload } from '@v4a/schemas';
import type { PilotLesson } from '@/lib/pilot-curriculum';
import { AudioPlayerBar, DialectBadge } from '@/components/AudioPlayerBar';
import { VoiceRecorderWidget } from '@/components/VoiceRecorderWidget';
import { useLearner } from '@/lib/learner-store';
import { speakVietnamese } from '@/lib/speech';

export function LessonPlayer({ lesson }: { lesson: PilotLesson }) {
  const { state, completeLesson } = useLearner();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [lessonFinished, setLessonFinished] = useState(false);

  // Per-activity interactive state
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  const [blankInput, setBlankInput] = useState('');
  const [blankResult, setBlankResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [shadowTimer, setShadowTimer] = useState<number | null>(null);

  const parsedActivities = useMemo(
    () => lesson.activities.map((raw) => resolveActivityForClient(raw)),
    [lesson.activities]
  );

  const requiredIds = useMemo(
    () =>
      parsedActivities
        .filter(
          (r): r is { supported: true; data: LessonActivityPayload } =>
            r.supported && r.data.is_required
        )
        .map((r) => r.data.id),
    [parsedActivities]
  );

  const currentOutcome = parsedActivities[currentIdx];
  const progressPct = calculateLessonCompletionPct(requiredIds, completedIds);

  const markActivityComplete = (id: string) => {
    setCompletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleNext = () => {
    if (currentOutcome?.supported) {
      markActivityComplete(currentOutcome.data.id);
    }
    setBlankInput('');
    setBlankResult('idle');
    setFlippedCards({});
    setShadowTimer(null);

    if (currentIdx < parsedActivities.length - 1) {
      setCurrentIdx((i) => i + 1);
    } else {
      completeLesson(lesson.slug, lesson.xpReward, lesson.titleEn);
      setLessonFinished(true);
    }
  };

  if (lessonFinished) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-teal-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0FDFA] text-[#0F766E]">
          <Award className="h-9 w-9" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Lesson Completed!</h1>
        <p className="font-vi mt-1 text-lg font-medium text-[#0F766E]">Xuất sắc! Chúc mừng bạn!</p>
        <p className="mt-2 text-sm text-slate-600">
          You finished <strong>{lesson.titleEn}</strong> and earned{' '}
          <strong className="text-[#D97706]">+{lesson.xpReward} XP</strong>.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/learn"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0d5e58]"
          >
            Back to Curriculum
          </Link>
          <Link
            href="/progress"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            View XP & Streak
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header & Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Lessons
        </Link>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800">
            {lesson.level}
          </span>
          <DialectBadge accent={state.preferredAccent} />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{lesson.titleEn}</h1>
            <p className="font-vi text-sm font-medium text-teal-700">{lesson.titleVi}</p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Step {currentIdx + 1} / {parsedActivities.length}
          </span>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
            style={{
              width: `${Math.max(
                progressPct,
                Math.round(((currentIdx + 1) / parsedActivities.length) * 100)
              )}%`,
            }}
          />
        </div>
      </div>

      {/* Activity Renderer */}
      {currentOutcome && !currentOutcome.supported && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 text-amber-700" />
            <div>
              <h2 className="font-semibold text-amber-900">Unsupported Activity Version</h2>
              <p className="mt-1 text-sm text-amber-800">{currentOutcome.fallback.message_en}</p>
            </div>
          </div>
        </div>
      )}

      {currentOutcome && currentOutcome.supported && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-2">
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
              {currentOutcome.data.activity_type.replace('_', ' ')}
            </span>
            <span className="text-xs text-slate-400">
              Schema v{currentOutcome.data.schema_version} · Zod Verified
            </span>
          </div>

          <h2 className="text-lg font-bold text-slate-900">{currentOutcome.data.title_en}</h2>
          <p className="mt-1 text-sm text-slate-600">{currentOutcome.data.instructions_en}</p>

          <div className="mt-6">
            {/* 1. FLASHCARD */}
            {currentOutcome.data.activity_type === 'flashcard' && (
              <div className="space-y-4">
                {currentOutcome.data.payload.cards.map((card, idx) => {
                  const flipped = !!flippedCards[idx];
                  const activeText =
                    state.preferredAccent === 'south' && card.term_south_vi
                      ? card.term_south_vi
                      : card.term_vi;
                  return (
                    <div
                      key={card.term_vi}
                      className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-vi text-2xl font-bold text-slate-900">{activeText}</p>
                          {card.term_south_vi && (
                            <p className="font-vi mt-1 text-xs text-slate-500">
                              North: <strong>{card.term_vi}</strong> · South:{' '}
                              <strong>{card.term_south_vi}</strong>
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setFlippedCards((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {flipped ? 'Hide Meaning' : 'Reveal Meaning'}
                        </button>
                      </div>

                      {flipped && (
                        <div className="mt-3 rounded-lg bg-[#F0FDFA] px-3 py-2 text-sm font-medium text-[#0F766E]">
                          {card.meaning_en}
                        </div>
                      )}

                      <div className="mt-3">
                        <AudioPlayerBar
                          textNorth={card.term_vi}
                          textSouth={card.term_south_vi ?? card.term_vi}
                          compact
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 2. SHADOWING */}
            {currentOutcome.data.activity_type === 'shadowing' && (
              <div className="space-y-4">
                {currentOutcome.data.payload.segments.map((seg, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-[#F0FDFA]/50 p-4 space-y-3"
                  >
                    <p className="font-vi text-xl font-bold text-slate-900">
                      {state.preferredAccent === 'south' && seg.text_vi_south
                        ? seg.text_vi_south
                        : seg.text_vi_north}
                    </p>
                    {seg.text_vi_south && (
                      <p className="font-vi text-xs text-slate-500">
                        North: {seg.text_vi_north} · South: {seg.text_vi_south}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          const text =
                            state.preferredAccent === 'south' && seg.text_vi_south
                              ? seg.text_vi_south
                              : seg.text_vi_north;
                          speakVietnamese(text, {
                            speed: state.audioSpeed,
                            accent: state.preferredAccent,
                            onEnd: () => {
                              setShadowTimer(Math.round(seg.pause_ms / 1000));
                              setTimeout(() => setShadowTimer(null), seg.pause_ms);
                            },
                          });
                        }}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0d5e58]"
                      >
                        <Volume2 className="h-4 w-4" />
                        Play & Repeat
                      </button>
                      {shadowTimer !== null && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          Your turn! Speak aloud ({shadowTimer}s pause)
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 3. VOICE RECORDING */}
            {currentOutcome.data.activity_type === 'voice_recording' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-teal-100 bg-[#F0FDFA] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">
                    Prompt
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {currentOutcome.data.payload.prompt_en}
                  </p>
                  <p className="font-vi mt-3 text-2xl font-bold text-slate-900">
                    {currentOutcome.data.payload.model_text_vi}
                  </p>
                </div>

                <AudioPlayerBar
                  textNorth={currentOutcome.data.payload.model_text_vi}
                  textSouth={currentOutcome.data.payload.model_text_vi}
                />

                <VoiceRecorderWidget
                  maxDurationMs={currentOutcome.data.payload.max_duration_ms}
                  onRecorded={() => markActivityComplete(currentOutcome.data.id)}
                />
              </div>
            )}

            {/* 4. ROLE PLAY */}
            {currentOutcome.data.activity_type === 'role_play' && (
              <div className="space-y-4">
                <div className="rounded-xl bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800">
                  Scenario: {currentOutcome.data.payload.scenario_en}
                </div>
                <div className="space-y-4">
                  {currentOutcome.data.payload.turns.map((turn, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
                          Turn {idx + 1} · Partner Line
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            speakVietnamese(turn.partner_line_vi, {
                              speed: state.audioSpeed,
                              accent: state.preferredAccent,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-teal-800 ring-1 ring-slate-200 hover:bg-teal-50"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          Listen
                        </button>
                      </div>
                      <p className="font-vi text-lg font-bold text-slate-900">
                        {turn.partner_line_vi}
                      </p>

                      <div className="rounded-lg border border-teal-200 bg-[#F0FDFA] p-3">
                        <p className="text-xs font-semibold text-teal-800">
                          Your Prompt: {turn.prompt_hint_en}
                        </p>
                        <p className="font-vi mt-1 text-sm font-medium text-slate-800">
                          Sample: {turn.sample_response_vi}
                        </p>
                      </div>

                      <div>
                        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-teal-800">
                          <Mic className="h-3.5 w-3.5" />
                          Record your response:
                        </div>
                        <VoiceRecorderWidget
                          maxDurationMs={20_000}
                          onRecorded={() => markActivityComplete(currentOutcome.data.id)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. FILL BLANK (Graded via @v4a/content-engine gradeServerAnswerKey) */}
            {currentOutcome.data.activity_type === 'fill_blank' && (() => {
              const fbActivity = currentOutcome.data;
              return (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                  <p className="font-vi text-2xl font-bold text-slate-900">
                    {fbActivity.payload.sentence_template_vi}
                  </p>
                  {fbActivity.payload.word_bank &&
                    fbActivity.payload.word_bank.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-slate-500">Word bank:</span>
                        {fbActivity.payload.word_bank.map((word) => (
                          <button
                            key={word}
                            type="button"
                            onClick={() => {
                              setBlankInput(word);
                              setBlankResult('idle');
                            }}
                            className="font-vi rounded-lg border border-slate-200 bg-white px-3 py-1 text-sm font-semibold text-slate-800 hover:border-[#0F766E] hover:bg-[#F0FDFA]"
                          >
                            {word}
                          </button>
                        ))}
                      </div>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={blankInput}
                    onChange={(e) => {
                      setBlankInput(e.target.value);
                      setBlankResult('idle');
                    }}
                    placeholder="Type Vietnamese word (with diacritics)..."
                    className="font-vi flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const qId = fbActivity.payload.question_id;
                      const key = lesson.answerKeys[qId];
                      if (!key) return;
                      const res = gradeServerAnswerKey(key, { text_answers: [blankInput] });
                      setBlankResult(res.isCorrect ? 'correct' : 'wrong');
                      if (res.isCorrect) {
                        markActivityComplete(fbActivity.id);
                      }
                    }}
                    className="rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0d5e58]"
                  >
                    Check Answer
                  </button>
                </div>

                {blankResult === 'correct' && (
                  <div className="flex items-center gap-2 rounded-xl bg-green-50 p-3.5 text-sm font-semibold text-[#15803D]">
                    <CheckCircle2 className="h-5 w-5" />
                    Correct! Verified with strict Vietnamese diacritic & North/South variant
                    grading.
                  </div>
                )}

                {blankResult === 'wrong' && (
                  <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3.5 text-sm font-semibold text-[#B91C1C]">
                    <XCircle className="h-5 w-5" />
                    Not quite yet — check the Vietnamese diacritics (tone marks) and try again!
                  </div>
                )}
              </div>
              );
            })()}

            {/* 6. CULTURE */}
            {currentOutcome.data.activity_type === 'culture' && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 space-y-3">
                <div className="flex items-center gap-2 text-amber-800">
                  <Sparkles className="h-5 w-5" />
                  <h3 className="font-bold">{currentOutcome.data.payload.title_en}</h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-700">
                  {currentOutcome.data.payload.body_markdown_en}
                </p>
                <ul className="space-y-1.5 text-xs">
                  {currentOutcome.data.payload.dos_and_donts.map((item, idx) => (
                    <li
                      key={idx}
                      className={`flex items-start gap-2 rounded-lg px-3 py-2 font-medium ${
                        item.kind === 'do'
                          ? 'bg-green-50 text-[#15803D]'
                          : 'bg-red-50 text-[#B91C1C]'
                      }`}
                    >
                      <span className="font-bold uppercase">{item.kind === 'do' ? 'DO:' : "DON'T:"}</span>
                      <span>{item.text_en}</span>
                    </li>
                  ))}
                </ul>
                <div className="rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-teal-800 ring-1 ring-amber-200/80">
                  Takeaway: {currentOutcome.data.payload.takeaway_en}
                </div>
              </div>
            )}
          </div>

          {/* Navigation Footer */}
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => {
                setBlankInput('');
                setBlankResult('idle');
                setCurrentIdx((i) => Math.max(0, i - 1));
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0d5e58]"
            >
              {currentIdx === parsedActivities.length - 1 ? 'Complete Lesson' : 'Continue'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
