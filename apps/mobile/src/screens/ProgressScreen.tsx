import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { useMobileLearner } from '../store';
import { PILOT_LESSONS } from '../curriculum';

export function ProgressScreen() {
  const { state } = useMobileLearner();
  const pct = Math.round((state.completedLessons.length / PILOT_LESSONS.length) * 100);

  const badges = [
    {
      id: 'b1',
      title: 'First Step (Bước Đầu)',
      desc: 'Complete your first Vietnamese lesson.',
      unlocked: state.completedLessons.length >= 1,
    },
    {
      id: 'b2',
      title: 'Pilot Explorer',
      desc: 'Complete all 3 Pilot A0–A2 lessons.',
      unlocked: state.completedLessons.length >= PILOT_LESSONS.length,
    },
    {
      id: 'b3',
      title: '50 XP Milestone',
      desc: 'Earn at least 50 XP across lessons.',
      unlocked: state.xpTotal >= 50,
    },
  ];

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.heading}>Progress & Milestones</Text>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>STREAK</Text>
          <Text style={styles.statValue}>{state.streakDays}d</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>TOTAL XP</Text>
          <Text style={[styles.statValue, { color: colors.brandPrimary }]}>
            {state.xpTotal}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>MASTERY</Text>
          <Text style={[styles.statValue, { color: colors.success }]}>{pct}%</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Badges</Text>
        {badges.map((b) => (
          <View
            key={b.id}
            style={[styles.badgeCard, b.unlocked ? styles.badgeUnlocked : styles.badgeLocked]}
          >
            <Text style={styles.badgeIcon}>{b.unlocked ? '🏅' : '🔒'}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.badgeTitle}>{b.title}</Text>
              <Text style={styles.badgeDesc}>{b.desc}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent XP Activity</Text>
        {state.xpLedger.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Complete a lesson in the Learn tab to earn your first XP!
            </Text>
          </View>
        ) : (
          state.xpLedger.map((entry) => (
            <View key={entry.id} style={styles.ledgerRow}>
              <Text style={styles.ledgerSource}>{entry.source}</Text>
              <Text style={styles.ledgerAmount}>+{entry.amount} XP</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 18,
    paddingBottom: 32,
  },
  heading: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.brandSecondary,
    marginTop: 4,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  badgeUnlocked: {
    backgroundColor: colors.brandSurface,
    borderColor: colors.tealBorder,
  },
  badgeLocked: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    opacity: 0.65,
  },
  badgeIcon: {
    fontSize: 24,
  },
  badgeTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
  },
  badgeDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  emptyText: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  ledgerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  ledgerSource: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
    marginRight: 8,
  },
  ledgerAmount: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.brandSecondary,
  },
});
