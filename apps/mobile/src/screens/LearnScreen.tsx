import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PILOT_LEVEL_CODES } from '@v4a/constants';
import type { PilotLevelCode } from '@v4a/shared-types';
import { colors } from '../theme';
import { PILOT_LESSONS, MobileLesson } from '../curriculum';
import { useMobileLearner } from '../store';

interface Props {
  onOpenLesson: (lesson: MobileLesson) => void;
}

export function LearnScreen({ onOpenLesson }: Props) {
  const { state } = useMobileLearner();
  const [level, setLevel] = useState<'ALL' | PilotLevelCode>('ALL');

  const lessons =
    level === 'ALL' ? PILOT_LESSONS : PILOT_LESSONS.filter((l) => l.level === level);

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.heading}>Pilot Curriculum (A0–A2)</Text>
      <Text style={styles.subheading}>
        Tap any lesson to practice listening, speaking, and regional variants.
      </Text>

      <View style={styles.filterRow}>
        {(['ALL', ...PILOT_LEVEL_CODES] as const).map((lvl) => {
          const active = level === lvl;
          return (
            <Pressable
              key={lvl}
              onPress={() => setLevel(lvl)}
              style={[styles.filterTab, active && styles.filterTabActive]}
            >
              <Text style={[styles.filterTabText, active && styles.filterTabTextActive]}>
                {lvl === 'ALL' ? 'All' : lvl}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {lessons.map((lesson) => {
        const done = state.completedLessons.includes(lesson.slug);
        return (
          <Pressable
            key={lesson.slug}
            onPress={() => onOpenLesson(lesson)}
            style={styles.lessonCard}
            accessibilityRole="button"
            accessibilityLabel={lesson.titleEn}
          >
            <View style={styles.lessonTopRow}>
              <View style={styles.levelBadge}>
                <Text style={styles.levelBadgeText}>
                  {lesson.level} · Topic {lesson.topicNumber}
                </Text>
              </View>
              <Text style={[styles.statusText, done && styles.statusDone]}>
                {done ? '✓ Completed' : `~${lesson.estimatedMinutes} min`}
              </Text>
            </View>

            <Text style={styles.lessonTitle}>{lesson.titleEn}</Text>
            <Text style={styles.lessonVi}>{lesson.titleVi}</Text>
            <Text style={styles.lessonDesc}>{lesson.descriptionEn}</Text>

            <View style={styles.lessonFooter}>
              <Text style={styles.xpBadge}>+{lesson.xpReward} XP</Text>
              <Text style={styles.ctaText}>{done ? 'Review →' : 'Start Lesson →'}</Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 14,
    paddingBottom: 32,
  },
  heading: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },
  subheading: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: -6,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterTab: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabActive: {
    backgroundColor: colors.brandPrimary,
    borderColor: colors.brandPrimary,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  lessonCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 6,
  },
  lessonTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelBadge: {
    backgroundColor: colors.brandSurface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  levelBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.brandPrimary,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
  statusDone: {
    color: colors.success,
    fontWeight: '800',
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    marginTop: 4,
  },
  lessonVi: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.brandPrimary,
  },
  lessonDesc: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  lessonFooter: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  xpBadge: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.brandSecondary,
  },
  ctaText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.brandPrimary,
  },
});
