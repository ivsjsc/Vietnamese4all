import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PLAYBACK_SPEEDS } from '@v4a/constants';
import type { VietnameseAccent } from '@v4a/shared-types';
import { colors } from '../theme';
import { useMobileLearner } from '../store';
import { speakVietnameseNative, stopVietnameseNative } from '../speech';

interface Props {
  textNorth: string;
  textSouth?: string;
}

export function DialectAudioBar({ textNorth, textSouth }: Props) {
  const { state, setAudioSpeed } = useMobileLearner();
  const [playing, setPlaying] = useState<VietnameseAccent | null>(null);

  const handlePlay = (accent: VietnameseAccent) => {
    if (playing === accent) {
      stopVietnameseNative();
      setPlaying(null);
      return;
    }
    const phrase = accent === 'south' && textSouth ? textSouth : textNorth;
    setPlaying(accent);
    speakVietnameseNative(phrase, {
      speed: state.audioSpeed,
      accent,
      onDone: () => setPlaying(null),
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.dialectRow}>
        <Pressable
          onPress={() => handlePlay('north')}
          style={[
            styles.playButton,
            playing === 'north' ? styles.playNorthActive : styles.playNorthIdle,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Play Northern Hanoi pronunciation"
        >
          <Text
            style={[
              styles.playButtonText,
              playing === 'north' ? styles.textWhite : styles.textTeal,
            ]}
          >
            {playing === 'north' ? '■ Stop North' : '▶ North (Hanoi)'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handlePlay('south')}
          style={[
            styles.playButton,
            playing === 'south' ? styles.playSouthActive : styles.playSouthIdle,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Play Southern Ho Chi Minh City pronunciation"
        >
          <Text
            style={[
              styles.playButtonText,
              playing === 'south' ? styles.textWhite : styles.textAmber,
            ]}
          >
            {playing === 'south' ? '■ Stop South' : '▶ South (HCMC)'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.speedRow}>
        <Text style={styles.speedLabel}>Speed:</Text>
        {PLAYBACK_SPEEDS.map((spd) => {
          const active = state.audioSpeed === spd;
          return (
            <Pressable
              key={spd}
              onPress={() => setAudioSpeed(spd)}
              style={[styles.speedChip, active && styles.speedChipActive]}
              accessibilityRole="button"
              accessibilityLabel={`Set playback speed to ${spd}x`}
            >
              <Text style={[styles.speedChipText, active && styles.textWhite]}>{spd}x</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 10,
  },
  dialectRow: {
    flexDirection: 'row',
    gap: 8,
  },
  playButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderWidth: 1,
  },
  playNorthIdle: {
    backgroundColor: colors.surface,
    borderColor: colors.tealBorder,
  },
  playNorthActive: {
    backgroundColor: colors.brandPrimary,
    borderColor: colors.brandPrimary,
  },
  playSouthIdle: {
    backgroundColor: colors.surface,
    borderColor: colors.amberBorder,
  },
  playSouthActive: {
    backgroundColor: colors.brandSecondary,
    borderColor: colors.brandSecondary,
  },
  playButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  textTeal: {
    color: colors.brandPrimary,
  },
  textAmber: {
    color: '#92400E',
  },
  textWhite: {
    color: '#FFFFFF',
  },
  speedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  speedLabel: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
    marginRight: 4,
  },
  speedChip: {
    minHeight: 36,
    minWidth: 48,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speedChipActive: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
  speedChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
});
