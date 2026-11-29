# ADR-0004: Expo + React Native Development Builds for Android

- **ADR ID:** ADR-0004
- **Status:** `ACCEPTED`
- **Owner:** Product Owner & Lead Technical Architect
- **Date:** 2026-11-29

## Context
React Native + TypeScript is confirmed for the Android mobile app. The app requires reliable audio playback with speed control, microphone permission handling, voice recording, audio interruption recovery (calls, headphones, backgrounding), secure token storage, and deep linking.

## Decision
Adopt **Expo with Development Builds (Continuous Native Generation / Prebuild)** for `apps/mobile`:
- Use Expo Development Builds (not Expo Go) so native audio modules, Keystore (`expo-secure-store`), and custom Android permissions/config plugins work reliably.
- Final Android build/distribution pipeline (Expo EAS Build vs. self-hosted Gradle CI on GitHub Actions) remains `PROPOSED` pending DevOps cost/ops confirmation.

## Alternatives Considered
1. **Bare React Native CLI:** Rejected for MVP due to higher native boilerplate, slower upgrade cadence, and unnecessary friction before low-level C++/DSP tone analysis is required.
2. **Expo Go only:** Rejected because custom native audio and production-grade recording/interruption behavior require Development Builds.

## Consequences
- **Positive:** Faster MVP delivery, clean `pnpm` monorepo integration, standardized permissions and secure storage, and future readiness for iOS.
- **Trade-offs:** Must validate real-device Android audio recording/interruption early in Mobile development.

## Security / Privacy Impact
- Uses `expo-secure-store` (Android Keystore) for session tokens.
- Enforces just-in-time microphone permission prompts with explicit denial/recovery UX.

## Migration / Rollback Impact
- Expo Prebuild generates standard native Android project files, allowing transition to manual native maintenance if ever needed.
