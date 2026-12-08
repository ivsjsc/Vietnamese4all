import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { MAX_RECORDING_MS } from '@v4a/constants';
import { colors } from '../theme';
import { stopVietnameseNative } from '../speech';

interface Props {
  maxDurationMs?: number;
  onRecorded?: () => void;
}

export function VoiceRecorderCard({ maxDurationMs = 30_000, onRecorded }: Props) {
  const effectiveMaxSec = Math.round(Math.min(maxDurationMs, MAX_RECORDING_MS) / 1000);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 250);

  const [recordedUri, setRecordedUri] = useState<string | null>(null);
  const [permDenied, setPermDenied] = useState(false);

  const player = useAudioPlayer(recordedUri);
  const playerStatus = useAudioPlayerStatus(player);

  const startRecording = async () => {
    stopVietnameseNative();
    setPermDenied(false);

    const perm = await requestRecordingPermissionsAsync();
    if (!perm.granted) {
      setPermDenied(true);
      return;
    }

    await setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true,
    });

    await recorder.prepareToRecordAsync();
    recorder.record({ forDuration: effectiveMaxSec });
  };

  const stopRecording = async () => {
    await recorder.stop();
    const uri = recorder.uri;
    if (uri) {
      setRecordedUri(uri);
      onRecorded?.();
    }
  };

  const playRecording = () => {
    if (!recordedUri) return;
    stopVietnameseNative();
    void player.seekTo(0);
    player.play();
  };

  const elapsedSec = Math.round((recorderState.durationMillis ?? 0) / 1000);

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        {!recorderState.isRecording ? (
          <Pressable
            onPress={() => void startRecording()}
            style={styles.recordBtn}
            accessibilityRole="button"
            accessibilityLabel="Start voice recording"
          >
            <Text style={styles.recordBtnText}>
              {recordedUri ? '🎙️ Record Again' : '🎙️ Start Recording'}
            </Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => void stopRecording()}
            style={styles.stopBtn}
            accessibilityRole="button"
            accessibilityLabel="Stop voice recording"
          >
            <Text style={styles.recordBtnText}>
              ■ Stop ({elapsedSec}s / {effectiveMaxSec}s)
            </Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.privacyNote}>
        Private on-device recording · Max {effectiveMaxSec}s
      </Text>

      {permDenied && (
        <View style={styles.deniedBox}>
          <Text style={styles.deniedTitle}>Microphone permission required</Text>
          <Text style={styles.deniedDesc}>
            Enable Microphone access in Android Settings to record and compare your pronunciation.
          </Text>
          <Pressable
            onPress={() => void Linking.openSettings()}
            style={styles.settingsBtn}
          >
            <Text style={styles.settingsBtnText}>Open App Settings</Text>
          </Pressable>
        </View>
      )}

      {recordedUri && !recorderState.isRecording && (
        <View style={styles.playbackRow}>
          <Pressable
            onPress={playRecording}
            style={styles.playbackBtn}
            accessibilityRole="button"
            accessibilityLabel="Play your recorded voice"
          >
            <Text style={styles.playbackBtnText}>
              {playerStatus.playing ? '🔊 Playing...' : '▶ Play My Recording'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setRecordedUri(null)}
            style={styles.clearBtn}
            accessibilityRole="button"
            accessibilityLabel="Delete recording"
          >
            <Text style={styles.clearBtnText}>Clear</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
  },
  recordBtn: {
    flex: 1,
    minHeight: 48,
    backgroundColor: colors.brandPrimary,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopBtn: {
    flex: 1,
    minHeight: 48,
    backgroundColor: colors.recording,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  privacyNote: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
  },
  deniedBox: {
    backgroundColor: colors.errorBg,
    borderRadius: 10,
    padding: 12,
    gap: 6,
  },
  deniedTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.error,
  },
  deniedDesc: {
    fontSize: 12,
    color: colors.error,
    lineHeight: 17,
  },
  settingsBtn: {
    marginTop: 4,
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  settingsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.error,
  },
  playbackRow: {
    flexDirection: 'row',
    gap: 8,
  },
  playbackBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: colors.brandSurface,
    borderWidth: 1,
    borderColor: colors.tealBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playbackBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.brandPrimary,
  },
  clearBtn: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
});
