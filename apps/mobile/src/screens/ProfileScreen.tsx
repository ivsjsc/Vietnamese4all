import React from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PLAYBACK_SPEEDS } from '@v4a/constants';
import { colors } from '../theme';
import { useMobileLearner } from '../store';

const PRIVACY_POLICY_URL = 'https://vietnamese4all.sweet-tooth-51a1.workers.dev/privacy/';

export function ProfileScreen() {
  const {
    state,
    setDisplayName,
    setPreferredAccent,
    setAudioSpeed,
    setDailyGoalMinutes,
    setAiRecordingConsent,
    resetAllData,
  } = useMobileLearner();

  const confirmReset = () => {
    Alert.alert(
      'Delete Local Progress & Data',
      'This permanently clears all stored XP, completed lessons, preferences, and local data from your device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Data',
          style: 'destructive',
          onPress: () => {
            void resetAllData();
          },
        },
      ]
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.brandBanner}>
        <Image
          source={require('../../assets/app-logo.png')}
          style={styles.brandBannerLogo}
          accessibilityLabel="Vietnamese4all logo"
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.heading}>Profile & Preferences</Text>
          <Text style={styles.brandBannerSub}>Vietnamese4all · IVS Academy</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>DISPLAY NAME</Text>
        <TextInput
          value={state.displayName}
          onChangeText={setDisplayName}
          placeholder="Your name"
          style={styles.input}
        />

        <Text style={styles.label}>PREFERRED VIETNAMESE DIALECT</Text>
        <View style={styles.row}>
          <Pressable
            onPress={() => setPreferredAccent('north')}
            style={[
              styles.optionBtn,
              state.preferredAccent === 'north' && styles.optionBtnTeal,
            ]}
          >
            <Text
              style={[
                styles.optionBtnText,
                state.preferredAccent === 'north' && styles.textWhite,
              ]}
            >
              Northern (Hanoi)
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setPreferredAccent('south')}
            style={[
              styles.optionBtn,
              state.preferredAccent === 'south' && styles.optionBtnAmber,
            ]}
          >
            <Text
              style={[
                styles.optionBtnText,
                state.preferredAccent === 'south' && styles.textWhite,
              ]}
            >
              Southern (HCMC)
            </Text>
          </Pressable>
        </View>

        <Text style={styles.label}>DEFAULT AUDIO SPEED</Text>
        <View style={styles.row}>
          {PLAYBACK_SPEEDS.map((spd) => (
            <Pressable
              key={spd}
              onPress={() => setAudioSpeed(spd)}
              style={[styles.optionBtn, state.audioSpeed === spd && styles.optionBtnTeal]}
            >
              <Text
                style={[styles.optionBtnText, state.audioSpeed === spd && styles.textWhite]}
              >
                {spd}x
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>DAILY GOAL (MINUTES)</Text>
        <View style={styles.row}>
          {[5, 10, 15, 20].map((m) => (
            <Pressable
              key={m}
              onPress={() => setDailyGoalMinutes(m)}
              style={[styles.optionBtn, state.dailyGoalMinutes === m && styles.optionBtnTeal]}
            >
              <Text
                style={[styles.optionBtnText, state.dailyGoalMinutes === m && styles.textWhite]}
              >
                {m}m
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.consentRow}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.consentTitle}>AI Speech Feedback Consent</Text>
            <Text style={styles.consentDesc}>
              Opt-in only. Voice recordings stay private on your device by default.
            </Text>
          </View>
          <Switch
            value={state.aiRecordingConsent}
            onValueChange={setAiRecordingConsent}
            trackColor={{ false: '#CBD5E1', true: '#99F6E4' }}
            thumbColor={state.aiRecordingConsent ? colors.brandPrimary : '#F8FAFC'}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Privacy & Data Controls</Text>
        <Pressable
          onPress={() => void Linking.openURL(PRIVACY_POLICY_URL)}
          style={styles.linkBtn}
          accessibilityRole="link"
        >
          <Text style={styles.linkBtnText}>View Official Privacy Policy ↗</Text>
        </Pressable>

        <Pressable
          onPress={confirmReset}
          style={styles.dangerBtn}
          accessibilityRole="button"
        >
          <Text style={styles.dangerBtnText}>Delete / Reset All Local Data</Text>
        </Pressable>

        <Text style={styles.versionNote}>
          Vietnamese4all v1.0.0 · IVS Academy · Android Keystore Protected
        </Text>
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
  heading: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },
  brandBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandBannerLogo: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },
  brandBannerSub: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brandPrimary,
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 0.5,
    marginTop: 4,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.bg,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  optionBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  optionBtnTeal: {
    backgroundColor: colors.brandPrimary,
    borderColor: colors.brandPrimary,
  },
  optionBtnAmber: {
    backgroundColor: colors.brandSecondary,
    borderColor: colors.brandSecondary,
  },
  optionBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    textAlign: 'center',
  },
  textWhite: {
    color: '#FFFFFF',
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  consentTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  consentDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  linkBtn: {
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.tealBorder,
    backgroundColor: colors.brandSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.brandPrimary,
  },
  dangerBtn: {
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: colors.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.error,
  },
  versionNote: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
});
