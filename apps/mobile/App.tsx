import React, { useEffect, useState } from 'react';
import { AppState, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { setIsAudioActiveAsync } from 'expo-audio';
import { colors } from './src/theme';
import { MobileLearnerProvider } from './src/store';
import { MobileLesson } from './src/curriculum';
import { stopVietnameseNative } from './src/speech';
import { HomeScreen } from './src/screens/HomeScreen';
import { LearnScreen } from './src/screens/LearnScreen';
import { PracticeScreen } from './src/screens/PracticeScreen';
import { ProgressScreen } from './src/screens/ProgressScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { LessonPlayerScreen } from './src/screens/LessonPlayerScreen';

type TabKey = 'Home' | 'Learn' | 'Practice' | 'Progress' | 'Profile';

const TABS: { key: TabKey; icon: string; label: string }[] = [
  { key: 'Home', icon: '🏠', label: 'Home' },
  { key: 'Learn', icon: '📘', label: 'Learn' },
  { key: 'Practice', icon: '🎙️', label: 'Practice' },
  { key: 'Progress', icon: '📊', label: 'Progress' },
  { key: 'Profile', icon: '👤', label: 'Profile' },
];

function MainShell() {
  const [activeTab, setActiveTab] = useState<TabKey>('Home');
  const [activeLesson, setActiveLesson] = useState<MobileLesson | null>(null);

  // ADR-0004: Gracefully suspend audio on OS backgrounding / incoming call interruptions
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background' || nextState === 'inactive') {
        stopVietnameseNative();
        void setIsAudioActiveAsync(false);
      } else if (nextState === 'active') {
        void setIsAudioActiveAsync(true);
      }
    });
    return () => sub.remove();
  }, []);

  if (activeLesson) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="dark" />
        <LessonPlayerScreen lesson={activeLesson} onExit={() => setActiveLesson(null)} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      {/* App Header */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <Image
            source={require('./assets/app-logo.png')}
            style={styles.brandLogo}
            accessibilityLabel="Vietnamese4all app icon"
          />
          <View>
            <Text style={styles.brandTitle}>Vietnamese4all</Text>
            <Text style={styles.brandSub}>IVS Academy · Real-Life Vietnamese</Text>
          </View>
        </View>
        <View style={styles.pilotBadge}>
          <Text style={styles.pilotBadgeText}>A0–A2</Text>
        </View>
      </View>

      {/* Active Tab Content */}
      <View style={styles.body}>
        {activeTab === 'Home' && (
          <HomeScreen
            onOpenLesson={setActiveLesson}
            onSwitchTab={(t) => setActiveTab(t)}
          />
        )}
        {activeTab === 'Learn' && <LearnScreen onOpenLesson={setActiveLesson} />}
        {activeTab === 'Practice' && <PracticeScreen />}
        {activeTab === 'Progress' && <ProgressScreen />}
        {activeTab === 'Profile' && <ProfileScreen />}
      </View>

      {/* 5-Tab Bottom Navigation (48x48dp+ touch targets) */}
      <View style={styles.tabBar}>
        {TABS.map((t) => {
          const selected = activeTab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => {
                stopVietnameseNative();
                setActiveTab(t.key);
              }}
              style={styles.tabItem}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={t.label}
            >
              <Text style={styles.tabIcon}>{t.icon}</Text>
              <Text style={[styles.tabLabel, selected && styles.tabLabelActive]}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MobileLearnerProvider>
        <MainShell />
      </MobileLearnerProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandLogo: {
    width: 38,
    height: 38,
    borderRadius: 9,
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  brandSub: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.brandPrimary,
  },
  pilotBadge: {
    backgroundColor: colors.brandSurface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.tealBorder,
  },
  pilotBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.brandPrimary,
  },
  body: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: 4,
  },
  tabItem: {
    flex: 1,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabIcon: {
    fontSize: 18,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabLabelActive: {
    color: colors.brandPrimary,
    fontWeight: '800',
  },
});
