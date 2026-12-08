import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  calculateLessonCompletionPct,
  gradeServerAnswerKey,
  resolveActivityForClient,
} from '@v4a/content-engine';
import type { LessonActivityPayload } from '@v4a/schemas';
import { colors } from '../theme';
import { formatAccentLabel, MobileLesson } from '../curriculum';
import { useMobileLearner } from '../store';
import { DialectAudioBar } from '../components/DialectAudioBar';
import { VoiceRecorderCard } from '../components/VoiceRecorderCard';
import { speakVietnameseNative, stopVietnameseNative } from '../speech';

interface Props {
  lesson: MobileLesson;
  onExit: () => void;
}

export function LessonPlayerScreen({ lesson, onExit }: Props) {
  const { state, completeLesson } = useMobileLearner();
  const [stepIdx, setStepIdx] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [blankInput, setBlankInput] = useState('');
  const [blankStatus, setBlankStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [shadowHint, setShadowHint] = useState<string | null>(null);

  const parsed = useMemo(
    () => lesson.activities.map((raw) => resolveActivityForClient(raw)),
    [lesson.activities]
  );

  const requiredIds = useMemo(
    () =>
      parsed
        .filter(
          (r): r is { supported: true; data: LessonActivityPayload } =>
            r.supported && r.data.is_required
        )
        .map((r) => r.data.id),
    [parsed]
  );

  const current = parsed[stepIdx];
  const pct = Math.max(
    calculateLessonCompletionPct(requiredIds, completedIds),
    Math.round(((stepIdx + 1) / parsed.length) * 100)
  );

  const markDone = (id: string) => {
    setCompletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleContinue = () => {
    stopVietnameseNative();
    if (current?.supported) {
      markDone(current.data.id);
    }
    setFlipped({});
    setBlankInput('');
    setBlankStatus('idle');
    setShadowHint(null);

    if (stepIdx < parsed.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      completeLesson(lesson.slug, lesson.xpReward, lesson.titleEn);
      setFinished(true);
    }
  };

  if (finished) {
    return (
      <View style={styles.finishContainer}>
        <Image
          source={require('../../assets/app-logo.png')}
          style={styles.finishLogo}
          accessibilityLabel="Vietnamese4all app icon"
        />
        <Text style={styles.finishTitle}>Lesson Completed!</Text>
        <Text style={styles.finishVi}>Xuất sắc! Chúc mừng bạn!</Text>
        <Text style={styles.finishDesc}>
          You finished {lesson.titleEn} and earned +{lesson.xpReward} XP.
        </Text>
        <Pressable onPress={onExit} style={styles.primaryBtn}>
          <Text style={styles.primaryBtnText}>Back to Curriculum</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => {
            stopVietnameseNative();
            onExit();
          }}
          style={styles.closeBtn}
          accessibilityRole="button"
          accessibilityLabel="Close lesson"
        >
          <Text style={styles.closeBtnText}>← Exit</Text>
        </Pressable>
        <View style={styles.topBarRight}>
          <Text style={styles.stepIndicator}>
            {stepIdx + 1} / {parsed.length} · {formatAccentLabel(state.preferredAccent)}
          </Text>
          <Image
            source={require('../../assets/app-logo.png')}
            style={styles.topBarLogo}
            accessibilityLabel="Vietnamese4all logo"
          />
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${pct}%` }]} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {current && !current.supported && (
          <View style={styles.fallbackCard}>
            <Text style={styles.fallbackTitle}>Unsupported Activity</Text>
            <Text style={styles.fallbackText}>{current.fallback.message_en}</Text>
          </View>
        )}

        {current && current.supported && (
          <View style={styles.activityCard}>
            <Text style={styles.typeTag}>
              {current.data.activity_type.replace('_', ' ').toUpperCase()}
            </Text>
            <Text style={styles.actTitle}>{current.data.title_en}</Text>
            <Text style={styles.actInstr}>{current.data.instructions_en}</Text>

            {/* 1. FLASHCARD */}
            {current.data.activity_type === 'flashcard' &&
              current.data.payload.cards.map((card, idx) => {
                const shown = !!flipped[idx];
                const displayVi =
                  state.preferredAccent === 'south' && card.term_south_vi
                    ? card.term_south_vi
                    : card.term_vi;
                return (
                  <View key={card.term_vi} style={styles.subCard}>
                    <View style={styles.cardHeaderRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.viBig}>{displayVi}</Text>
                        {card.term_south_vi && (
                          <Text style={styles.dialectDiff}>
                            North: {card.term_vi} · South: {card.term_south_vi}
                          </Text>
                        )}
                      </View>
                      <Pressable
                        onPress={() => setFlipped((p) => ({ ...p, [idx]: !p[idx] }))}
                        style={styles.revealBtn}
                      >
                        <Text style={styles.revealBtnText}>
                          {shown ? 'Hide' : 'Meaning'}
                        </Text>
                      </Pressable>
                    </View>
                    {shown && (
                      <View style={styles.meaningBanner}>
                        <Text style={styles.meaningBannerText}>{card.meaning_en}</Text>
                      </View>
                    )}
                    <DialectAudioBar
                      textNorth={card.term_vi}
                      textSouth={card.term_south_vi ?? card.term_vi}
                    />
                  </View>
                );
              })}

            {/* 2. SHADOWING */}
            {current.data.activity_type === 'shadowing' &&
              current.data.payload.segments.map((seg, idx) => {
                const phrase =
                  state.preferredAccent === 'south' && seg.text_vi_south
                    ? seg.text_vi_south
                    : seg.text_vi_north;
                return (
                  <View key={idx} style={styles.subCard}>
                    <Text style={styles.viBig}>{phrase}</Text>
                    <Pressable
                      onPress={() => {
                        setShadowHint('Listening to model...');
                        speakVietnameseNative(phrase, {
                          speed: state.audioSpeed,
                          accent: state.preferredAccent,
                          onDone: () => {
                            setShadowHint(
                              `Your turn! Speak aloud (${Math.round(seg.pause_ms / 1000)}s)...`
                            );
                          },
                        });
                      }}
                      style={styles.primaryBtn}
                    >
                      <Text style={styles.primaryBtnText}>▶ Play & Shadow Aloud</Text>
                    </Pressable>
                    {shadowHint && <Text style={styles.shadowBanner}>{shadowHint}</Text>}
                  </View>
                );
              })}

            {/* 3. VOICE RECORDING */}
            {current.data.activity_type === 'voice_recording' && (() => {
              const vr = current.data;
              return (
                <View style={{ gap: 12 }}>
                  <View style={styles.subCard}>
                    <Text style={styles.promptLabel}>{vr.payload.prompt_en}</Text>
                    <Text style={styles.viBig}>{vr.payload.model_text_vi}</Text>
                    <DialectAudioBar
                      textNorth={vr.payload.model_text_vi}
                      textSouth={vr.payload.model_text_vi}
                    />
                  </View>
                  <VoiceRecorderCard
                    maxDurationMs={vr.payload.max_duration_ms}
                    onRecorded={() => markDone(vr.id)}
                  />
                </View>
              );
            })()}

            {/* 4. ROLE PLAY */}
            {current.data.activity_type === 'role_play' && (() => {
              const rp = current.data;
              return (
                <View style={{ gap: 12 }}>
                  <Text style={styles.scenarioBox}>Scenario: {rp.payload.scenario_en}</Text>
                  {rp.payload.turns.map((turn, idx) => (
                    <View key={idx} style={styles.subCard}>
                      <Text style={styles.turnTag}>PARTNER LINE {idx + 1}</Text>
                      <Text style={styles.viBig}>{turn.partner_line_vi}</Text>
                      <Pressable
                        onPress={() =>
                          speakVietnameseNative(turn.partner_line_vi, {
                            speed: state.audioSpeed,
                            accent: state.preferredAccent,
                          })
                        }
                        style={styles.revealBtn}
                      >
                        <Text style={styles.revealBtnText}>▶ Listen to Partner</Text>
                      </Pressable>
                      <View style={styles.meaningBanner}>
                        <Text style={styles.meaningBannerText}>
                          Prompt: {turn.prompt_hint_en}
                        </Text>
                        <Text style={styles.sampleText}>Sample: {turn.sample_response_vi}</Text>
                      </View>
                      <VoiceRecorderCard
                        maxDurationMs={20_000}
                        onRecorded={() => markDone(rp.id)}
                      />
                    </View>
                  ))}
                </View>
              );
            })()}

            {/* 5. FILL BLANK */}
            {current.data.activity_type === 'fill_blank' && (() => {
              const fb = current.data;
              return (
                <View style={{ gap: 12 }}>
                  <View style={styles.subCard}>
                    <Text style={styles.viBig}>{fb.payload.sentence_template_vi}</Text>
                    {fb.payload.word_bank && fb.payload.word_bank.length > 0 && (
                      <View style={styles.wordBankRow}>
                        {fb.payload.word_bank.map((w) => (
                          <Pressable
                            key={w}
                            onPress={() => {
                              setBlankInput(w);
                              setBlankStatus('idle');
                            }}
                            style={styles.wordChip}
                          >
                            <Text style={styles.wordChipText}>{w}</Text>
                          </Pressable>
                        ))}
                      </View>
                    )}
                  </View>

                  <TextInput
                    value={blankInput}
                    onChangeText={(t) => {
                      setBlankInput(t);
                      setBlankStatus('idle');
                    }}
                    placeholder="Tap a word above or type Vietnamese..."
                    style={styles.textInput}
                  />

                  <Pressable
                    onPress={() => {
                      const key = lesson.answerKeys[fb.payload.question_id];
                      if (!key) return;
                      const res = gradeServerAnswerKey(key, { text_answers: [blankInput] });
                      setBlankStatus(res.isCorrect ? 'correct' : 'wrong');
                      if (res.isCorrect) markDone(fb.id);
                    }}
                    style={styles.primaryBtn}
                  >
                    <Text style={styles.primaryBtnText}>Check Answer</Text>
                  </Pressable>

                  {blankStatus === 'correct' && (
                    <View style={styles.correctBox}>
                      <Text style={styles.correctText}>
                        ✓ Correct! Regional variant & Vietnamese diacritics verified.
                      </Text>
                    </View>
                  )}
                  {blankStatus === 'wrong' && (
                    <View style={styles.wrongBox}>
                      <Text style={styles.wrongText}>
                        Not quite — tap a word from the word bank or check tone marks!
                      </Text>
                    </View>
                  )}
                </View>
              );
            })()}

            {/* 6. CULTURE */}
            {current.data.activity_type === 'culture' && (
              <View style={styles.subCard}>
                <Text style={styles.cultureTitle}>{current.data.payload.title_en}</Text>
                <Text style={styles.cultureBody}>{current.data.payload.body_markdown_en}</Text>
                {current.data.payload.dos_and_donts.map((d, idx) => (
                  <Text
                    key={idx}
                    style={d.kind === 'do' ? styles.doItem : styles.dontItem}
                  >
                    {d.kind === 'do' ? '✓ DO: ' : "✕ DON'T: "}
                    {d.text_en}
                  </Text>
                ))}
                <Text style={styles.takeawayBox}>
                  {current.data.payload.takeaway_en}
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Bottom Footer */}
      <View style={styles.bottomBar}>
        <Pressable
          disabled={stepIdx === 0}
          onPress={() => {
            stopVietnameseNative();
            setBlankInput('');
            setBlankStatus('idle');
            setStepIdx((i) => Math.max(0, i - 1));
          }}
          style={[styles.secondaryBtn, stepIdx === 0 && { opacity: 0.4 }]}
        >
          <Text style={styles.secondaryBtnText}>Previous</Text>
        </Pressable>

        <Pressable onPress={handleContinue} style={[styles.primaryBtn, { flex: 1 }]}>
          <Text style={styles.primaryBtnText}>
            {stepIdx === parsed.length - 1 ? 'Complete Lesson ✓' : 'Continue →'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.surface,
  },
  closeBtn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingRight: 12,
  },
  closeBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textSecondary,
  },
  stepIndicator: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brandPrimary,
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#E2E8F0',
  },
  progressFill: {
    height: 6,
    backgroundColor: colors.brandPrimary,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  activityCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  typeTag: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.brandPrimary,
    letterSpacing: 0.6,
  },
  actTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.text,
  },
  actInstr: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  subCard: {
    backgroundColor: colors.bg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 10,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  viBig: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.text,
  },
  dialectDiff: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 3,
  },
  revealBtn: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  revealBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brandPrimary,
  },
  meaningBanner: {
    backgroundColor: colors.brandSurface,
    borderRadius: 10,
    padding: 10,
    gap: 4,
  },
  meaningBannerText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brandPrimary,
  },
  sampleText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  shadowBanner: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
    backgroundColor: colors.amberSurface,
    padding: 10,
    borderRadius: 8,
    textAlign: 'center',
  },
  promptLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  scenarioBox: {
    backgroundColor: colors.amberSurface,
    color: '#92400E',
    padding: 12,
    borderRadius: 10,
    fontSize: 13,
    fontWeight: '700',
  },
  turnTag: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textMuted,
  },
  wordBankRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  wordChip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.tealBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordChipText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brandPrimary,
  },
  textInput: {
    minHeight: 48,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.text,
  },
  correctBox: {
    backgroundColor: colors.successBg,
    padding: 12,
    borderRadius: 10,
  },
  correctText: {
    color: colors.success,
    fontSize: 13,
    fontWeight: '700',
  },
  wrongBox: {
    backgroundColor: colors.errorBg,
    padding: 12,
    borderRadius: 10,
  },
  wrongText: {
    color: colors.error,
    fontSize: 13,
    fontWeight: '700',
  },
  cultureTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#92400E',
  },
  cultureBody: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  doItem: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.success,
  },
  dontItem: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.error,
  },
  takeawayBox: {
    backgroundColor: colors.surface,
    padding: 10,
    borderRadius: 8,
    fontSize: 13,
    fontWeight: '700',
    color: colors.brandPrimary,
  },
  fallbackCard: {
    backgroundColor: colors.amberSurface,
    padding: 16,
    borderRadius: 14,
  },
  fallbackTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#92400E',
  },
  fallbackText: {
    fontSize: 13,
    color: '#92400E',
    marginTop: 4,
  },
  bottomBar: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  primaryBtn: {
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryBtn: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  finishContainer: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  finishLogo: {
    width: 72,
    height: 72,
    borderRadius: 18,
    marginBottom: 4,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  topBarLogo: {
    width: 26,
    height: 26,
    borderRadius: 6,
  },
  finishTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  },
  finishVi: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.brandPrimary,
  },
  finishDesc: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
  },
});
