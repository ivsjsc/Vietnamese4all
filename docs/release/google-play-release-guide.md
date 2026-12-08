# Google Play Release & Store Listing Guide — Vietnamese4all

**Application Name:** `Vietnamese4all`  
**Android Package ID:** `vn.edu.ivsacademy.vietnamese4all`  
**Initial Release:** `1.0.0` (`versionCode: 1`)  
**Live Privacy Policy URL:** https://vietnamese4all.sweet-tooth-51a1.workers.dev/privacy/

---

## 1. Ready-to-Upload Store Graphics

All required Google Play store graphics have been generated to exact pixel specifications in `docs/release/store-assets/`:

| Asset | Dimensions & Format | File Path |
| :--- | :--- | :--- |
| **App Icon** | `512 × 512` PNG (32-bit) | `docs/release/store-assets/play-store-icon-512x512.png` |
| **Feature Graphic** | `1024 × 500` PNG (24-bit RGB, no alpha) | `docs/release/store-assets/play-store-feature-graphic-1024x500.png` |

*(For phone & tablet screenshots: open the app on an Android phone or emulator across the 5 tabs — `Home`, `Learn`, `Practice`, `LessonPlayer`, `Progress` — and capture 4–6 screenshots at `1080 × 1920` or `1080 × 2400`.)*

---

## 2. Store Listing Copy (Copy & Paste into Play Console)

- **App Name (max 30 chars):**  
  `Vietnamese4all: Learn & Speak` *(29 chars)*

- **Short Description (max 80 chars):**  
  `Speak real-life Vietnamese with Northern & Southern voices from Day One.` *(72 chars)*

- **Full Description (max 4000 chars):**
  ```text
  Speak real-life Vietnamese from Day One with Vietnamese4all by IVS Academy!

  Designed with clear English-first guidance, Vietnamese4all helps beginners and everyday travelers understand, compare, and speak authentic Vietnamese across both major dialects: Northern (Hanoi) and Southern (Ho Chi Minh City).

  WHY LEARN WITH VIETNAMESE4ALL?
  • Authentic North & South Dialect Comparison: Hear and compare Hanoi vs. Saigon pronunciation and everyday vocabulary side-by-side (such as "nhé" vs. "nha", "cốc" vs. "ly", "rẽ" vs. "quẹo") with adjustable 0.75x, 1.0x, and 1.25x audio speeds.
  • Speak from Lesson One: Practice aloud using guided Shadowing timers, street-café Role-Play dialogues, and private Listen–Record–Compare voice exercises.
  • Smart Diacritic & Regional Grading: Interactive fill-in-the-blank exercises verify accurate Vietnamese tone marks while accepting both Northern and Southern variants.
  • Structured A0–A2 Curriculum: Bite-sized lessons covering greetings, politeness ("ạ" / "dạ"), ordering Vietnamese iced milk coffee (cà phê sữa đá), asking directions, and cultural etiquette.
  • Privacy by Default: Your voice recordings stay private on your device by default, and your learning progress is protected using Android Keystore storage.

  Built by IVS Academy to make practical, respectful Vietnamese accessible to learners worldwide.
  ```

- **Category:** `Education`
- **Tags:** `Language learning`, `Education`
- **Contact Email:** `info@ivsacademy.edu.vn`
- **Website:** `https://vietnamese4all.sweet-tooth-51a1.workers.dev/`
- **Privacy Policy URL:** `https://vietnamese4all.sweet-tooth-51a1.workers.dev/privacy/`

---

## 3. Google Play App Content Declarations

### 3.1. App Access
- Select **"All functionality in my app is available without any access restrictions."**  
  *(Reviewers can immediately access all A0–A2 lessons, North/South audio, and speaking exercises without login credentials.)*

### 3.2. Ads
- Select **"No, my app does not contain ads."**

### 3.3. Target Audience & Content
- Select **`13–15`, `16–17`, `18 and over`** *(Do **not** select under-13 age groups for initial launch to avoid Google Play Families Policy extra review delays).*

### 3.4. Data Safety Questionnaire
- **Does your app collect or share any of the required user data types?**
  - Select **"No"** for initial v1.0.0 offline/on-device release *(voice recordings and learning progress remain strictly local on the user's device and are not transmitted off-device)*.
  - Note: Once Supabase cloud sync / AI Speech Feedback is enabled in a future release, update Data Safety to declare *Audio files (Optional, user-initiated, encrypted in transit, user can request deletion)*.

---

## 4. Building & Submitting Updates

### Cloud Build (Expo EAS — Recommended)
```bash
cd apps/mobile
eas build --platform android --profile production
```
Produces a Google Play-signed `.aab` (Android App Bundle) ready to upload under **Google Play Console → Testing → Internal testing** (or **Production**).

### Preview APK (Direct Install on Phone)
```bash
cd apps/mobile
eas build --platform android --profile preview
```
