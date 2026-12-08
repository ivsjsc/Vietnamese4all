import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';
import { PILOT_VOCABULARY } from '../curriculum';
import { DialectAudioBar } from '../components/DialectAudioBar';
import { VoiceRecorderCard } from '../components/VoiceRecorderCard';

export function PracticeScreen() {
  const [query, setQuery] = useState('');

  const items = PILOT_VOCABULARY.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.termNorth.toLowerCase().includes(q) ||
      (item.termSouth?.toLowerCase().includes(q) ?? false) ||
      item.meaningEn.toLowerCase().includes(q)
    );
  });

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.heading}>Speaking & Dialect Studio</Text>
      <Text style={styles.subheading}>
        Listen–Record–Compare your pronunciation with Northern & Southern phrases.
      </Text>

      <View style={styles.studioBox}>
        <Text style={styles.studioTitle}>Free Speaking Sandbox</Text>
        <Text style={styles.studioPhrase}>“Xin chào! Cho mình một ly cà phê sữa đá nha.”</Text>
        <DialectAudioBar
          textNorth="Xin chào! Cho tôi một cốc cà phê sữa đá nhé."
          textSouth="Xin chào! Cho mình một ly cà phê sữa đá nha."
        />
        <VoiceRecorderCard maxDurationMs={30_000} />
      </View>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search Vietnamese or English vocabulary..."
        style={styles.searchInput}
      />

      {items.map((v) => (
        <View key={v.id} style={styles.vocabCard}>
          <View style={styles.vocabHeader}>
            <Text style={styles.levelBadge}>{v.level}</Text>
            <Text style={styles.topicText}>{v.topic}</Text>
          </View>

          <View style={styles.dialectCompareRow}>
            <View style={styles.northBox}>
              <Text style={styles.boxTagNorth}>NORTHERN</Text>
              <Text style={styles.termText}>{v.termNorth}</Text>
            </View>
            <View style={styles.southBox}>
              <Text style={styles.boxTagSouth}>SOUTHERN</Text>
              <Text style={styles.termText}>{v.termSouth ?? v.termNorth}</Text>
            </View>
          </View>

          <Text style={styles.meaningText}>{v.meaningEn}</Text>
          <Text style={styles.exampleVi}>{v.exampleVi}</Text>
          <Text style={styles.exampleEn}>{v.exampleEn}</Text>
          <Text style={styles.tipText}>💡 {v.tip}</Text>

          <DialectAudioBar textNorth={v.termNorth} textSouth={v.termSouth ?? v.termNorth} />
        </View>
      ))}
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
  studioBox: {
    backgroundColor: colors.brandSurface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.tealBorder,
    padding: 14,
    gap: 10,
  },
  studioTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.brandPrimary,
    textTransform: 'uppercase',
  },
  studioPhrase: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
  },
  searchInput: {
    minHeight: 48,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    fontSize: 14,
    color: colors.text,
  },
  vocabCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
    gap: 8,
  },
  vocabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.brandPrimary,
    backgroundColor: colors.brandSurface,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  topicText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  dialectCompareRow: {
    flexDirection: 'row',
    gap: 8,
  },
  northBox: {
    flex: 1,
    backgroundColor: colors.brandSurface,
    borderRadius: 10,
    padding: 10,
  },
  southBox: {
    flex: 1,
    backgroundColor: colors.amberSurface,
    borderRadius: 10,
    padding: 10,
  },
  boxTagNorth: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.brandPrimary,
  },
  boxTagSouth: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400E',
  },
  termText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    marginTop: 2,
  },
  meaningText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  exampleVi: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  exampleEn: {
    fontSize: 12,
    fontStyle: 'italic',
    color: colors.textMuted,
  },
  tipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brandPrimary,
  },
});
