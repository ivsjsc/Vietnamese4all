import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FOUNDATIONAL_TOPICS } from '@v4a/constants';
import { colors } from '../theme';
import { useMobileLearner } from '../store';
import { PILOT_LESSONS, MobileLesson } from '../curriculum';
import { DialectAudioBar } from '../components/DialectAudioBar';

interface Props {
  onOpenLesson: (lesson: MobileLesson) => void;
  onSwitchTab: (tab: 'Learn' | 'Practice' | 'Progress') => void;
}

export function HomeScreen({ onOpenLesson, onSwitchTab }: Props) {
  const { state, setPreferredAccent } = useMobileLearner();
  const nextLesson =
    PILOT_LESSONS.find((l) => !state.completedLessons.includes(l.slug)) ?? PILOT_LESSONS[0]!;

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Continue Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroHeaderRow}>
          <Text style={styles.heroGreeting}>HELLO, {state.displayName.toUpperCase()}</Text>
          <View style={styles.streakPill}>
            <Text style={styles.streakPillText}>🔥 {state.streakDays}d · {state.xpTotal} XP</Text>
          </View>
        </View>

        <Text style={styles.heroTitle}>{nextLesson.titleEn}</Text>
        <Text style={styles.heroSubtitleVi}>{nextLesson.titleVi}</Text>

        <Pressable
          onPress={() => onOpenLesson(nextLesson)}
          style={styles.heroButton}
          accessibilityRole="button"
          accessibilityLabel={`Start lesson ${nextLesson.titleEn}`}
        >
          <Text style={styles.heroButtonText}>
            {state.completedLessons.includes(nextLesson.slug)
              ? 'Review Lesson →'
              : 'Continue Lesson →'}
          </Text>
        </Pressable>
      </View>

      {/* Quick Dialect Switcher */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Active Vietnamese Voice</Text>
        <Text style={styles.sectionDesc}>
          Switch between Northern (Hanoi) and Southern (Ho Chi Minh City) pronunciation anytime.
        </Text>
        <View style={styles.dialectToggleRow}>
          <Pressable
            onPress={() => setPreferredAccent('north')}
            style={[
              styles.dialectChoice,
              state.preferredAccent === 'north' && styles.dialectChoiceNorth,
            ]}
          >
            <Text
              style={[
                styles.dialectChoiceTitle,
                state.preferredAccent === 'north' && styles.textTeal,
              ]}
            >
              Northern (Hanoi)
            </Text>
            <Text style={styles.dialectChoiceSub}>Chào bạn nhé!</Text>
          </Pressable>

          <Pressable
            onPress={() => setPreferredAccent('south')}
            style={[
              styles.dialectChoice,
              state.preferredAccent === 'south' && styles.dialectChoiceSouth,
            ]}
          >
            <Text
              style={[
                styles.dialectChoiceTitle,
                state.preferredAccent === 'south' && styles.textAmber,
              ]}
            >
              Southern (HCMC)
            </Text>
            <Text style={styles.dialectChoiceSub}>Chào bạn nha!</Text>
          </Pressable>
        </View>

        <View style={{ marginTop: 12 }}>
          <DialectAudioBar textNorth="Chào bạn nhé!" textSouth="Chào bạn nha!" />
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickRow}>
        <Pressable onPress={() => onSwitchTab('Learn')} style={styles.quickCard}>
          <Text style={styles.quickEmoji}>📚</Text>
          <Text style={styles.quickTitle}>A0–A2 Courses</Text>
          <Text style={styles.quickSub}>{PILOT_LESSONS.length} Pilot Lessons</Text>
        </Pressable>

        <Pressable onPress={() => onSwitchTab('Practice')} style={styles.quickCard}>
          <Text style={styles.quickEmoji}>🎙️</Text>
          <Text style={styles.quickTitle}>Speak & Vocab</Text>
          <Text style={styles.quickSub}>North/South Studio</Text>
        </Pressable>
      </View>

      {/* 12 Foundational Topics Roadmap */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>12 Real-Life Topics Roadmap</Text>
        <View style={styles.topicList}>
          {FOUNDATIONAL_TOPICS.slice(0, 6).map((t) => (
            <View key={t.slug} style={styles.topicRow}>
              <View style={styles.topicBadge}>
                <Text style={styles.topicBadgeText}>{t.number}</Text>
              </View>
              <Text style={styles.topicName}>{t.title_en}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  heroCard: {
    backgroundColor: colors.brandPrimary,
    borderRadius: 20,
    padding: 20,
    gap: 8,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroGreeting: {
    color: '#99F6E4',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  streakPill: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  streakPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 4,
  },
  heroSubtitleVi: {
    color: '#CCFBF1',
    fontSize: 15,
    fontWeight: '600',
  },
  heroButton: {
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroButtonText: {
    color: colors.brandPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  sectionDesc: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  dialectToggleRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  dialectChoice: {
    flex: 1,
    minHeight: 64,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: 12,
    justifyContent: 'center',
  },
  dialectChoiceNorth: {
    backgroundColor: colors.brandSurface,
    borderColor: colors.brandPrimary,
  },
  dialectChoiceSouth: {
    backgroundColor: colors.amberSurface,
    borderColor: colors.brandSecondary,
  },
  dialectChoiceTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  dialectChoiceSub: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  textTeal: {
    color: colors.brandPrimary,
  },
  textAmber: {
    color: '#92400E',
  },
  quickRow: {
    flexDirection: 'row',
    gap: 12,
  },
  quickCard: {
    flex: 1,
    minHeight: 96,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    justifyContent: 'center',
  },
  quickEmoji: {
    fontSize: 22,
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
    marginTop: 6,
  },
  quickSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  topicList: {
    marginTop: 12,
    gap: 8,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  topicBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.brandSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topicBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.brandPrimary,
  },
  topicName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
});
