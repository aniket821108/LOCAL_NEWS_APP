# LocalNews

A modern, editorial-style mobile and web news reader built with React Native, Expo, and TypeScript.

**Live Web Demo:** [https://localnewsapp.vercel.app](https://localnewsapp.vercel.app)  
**Download Android APK:** [Latest Release (v1.0.0)](https://github.com/aniket821108/LOCAL_NEWS_APP/releases/latest)

## Features

- **Editorial Home Feed (`HomeScreen`)**:
  - Time-of-day greeting, live/cached/offline status badge, and **LocalNews** masthead.
  - **Breaking Dispatch** strip, **Featured Story** hero card, **Trending Now** horizontal carousel, and **Latest Dispatches** feed.
  - Category filtering across **All News**, **Featured**, **Analysis & Blogs** (`/v4/blogs/`), **Mission Reports** (`/v4/reports/`), and **Space Agencies**.
  - Live client-side headline search with auto-suggestions and animated skeleton loading states.
- **Discovery & Advanced Search (`ExploreScreen`)**:
  - Client-side + live Spaceflight News API search (`/v4/articles/?search=...`).
  - Persisted **Recent Searches** history, **Trending Topics** (`# SpaceX`, `# NASA`, `# ISRO`, `# Artemis`, etc.), and verified **Publisher** filters powered by `/v4/info/`.
- **Persistent Bookmarks (`BookmarksScreen`)**:
  - Save/unbookmark articles across cards and the reader screen with `AsyncStorage` persistence.
  - Live saved count badge on the Bookmarks tab, search inside saved stories, and friendly empty state.
- **Immersive Article Reader (`DetailScreen`)**:
  - Scroll-tracked reading progress bar, full cover image, source & content-type badges, author attribution, publication date, and estimated reading time.
  - Native **Share** action (`Share.share` / Web Share API), quick **Save Story** toggle, **Read Full Article** CTA (`Linking.openURL`), and **Related Stories** recommendations.
- **Light, Dark & System Themes (`ProfileScreen`)**:
  - Persisted **System Default**, **Light Editorial**, and **Dark Night Reader** themes synced across tabs, headers, and cards.
  - Reader stats overview, manual feed sync, cache & search history clearing, and transparent data/privacy details.
- **Offline-Friendly Experience**:
  - Caches feed snapshots locally via `AsyncStorage`, detects connectivity with `expo-network`, displays a clear offline/cached banner, and handles image/API failures gracefully.

## Tech Stack

- **Framework**: React Native (`0.88.1`) with Expo (`~58.1.0`)
- **Language**: TypeScript (`~6.0.3`, strict mode)
- **Navigation**: `@react-navigation/native` (`^7.5.2`), `@react-navigation/native-stack` (`^7.21.1`), `@react-navigation/bottom-tabs` (`^7.22.0`)
- **Storage & Platform**: `@react-native-async-storage/async-storage`, `expo-network`, `expo-haptics`, `expo-splash-screen`, `expo-system-ui`, `react-native-safe-area-context`, `react-native-screens`, `@expo/vector-icons`, `expo-font`, `expo-status-bar`, `react-native-web`
- **News API**: [Spaceflight News API v4](https://api.spaceflightnewsapi.net/v4/articles/?limit=20) (free, no API key required; modular client ready for future regional news providers)
- **Android Distribution**: EAS Build (`eas.json` with `preview` APK & `production` AAB profiles, Android package `com.aniketkumar.localnews`)
- **Web Deployment**: Vercel (`vercel.json` with `npx expo export -p web`)

## Project Structure

```text
├── App.tsx                       # Providers, Bottom Tab Navigator, and Native Stack setup
├── app.json                      # Expo config (LocalNews branding, Android package, splash & icons)
├── eas.json                      # EAS Build profiles (development, preview APK, production AAB)
├── vercel.json                   # Vercel SPA build & rewrite configuration for Expo Web
├── src/
│   ├── api/
│   │   └── newsApi.ts            # Typed Spaceflight News API v4 client (articles, featured, blogs, reports, info)
│   ├── components/
│   │   ├── ArticleImage.tsx      # Fade-in image wrapper with graceful fallback UI
│   │   ├── CategoryChips.tsx     # Reusable horizontal category selector
│   │   ├── EmptyState.tsx        # Reusable themed empty state with action CTA
│   │   ├── ErrorView.tsx         # Friendly error card with Retry action
│   │   ├── NewsCard.tsx          # Featured, standard, and compact cards with bookmark & share
│   │   ├── OfflineBanner.tsx     # Offline / cached-feed indicator banner
│   │   ├── SearchBar.tsx         # Theme-aware search input with clear button
│   │   └── SkeletonLoader.tsx    # Pulsing skeleton placeholder cards
│   ├── context/
│   │   ├── BookmarksContext.tsx  # Persisted bookmarks state & haptic toggle
│   │   ├── NewsContext.tsx       # Dashboard feed, offline cache, connectivity & search history
│   │   └── ThemeContext.tsx      # System / Light / Dark theme provider & navigation theme
│   ├── screens/
│   │   ├── BookmarksScreen.tsx   # Saved stories list with filter & clear actions
│   │   ├── DetailScreen.tsx      # Reader view with progress bar, share, bookmark & related stories
│   │   ├── ExploreScreen.tsx     # Search, history, trending topics & verified publisher filters
│   │   ├── HomeScreen.tsx        # Editorial home feed with breaking, featured, trending & categories
│   │   └── ProfileScreen.tsx     # Appearance theme switcher, cache management & app info
│   ├── storage/
│   │   └── appStorage.ts         # AsyncStorage helpers for bookmarks, cache, theme & history
│   ├── theme/
│   │   └── tokens.ts             # Light/Dark palettes, typography scale, spacing, radii & shadows
│   ├── types/
│   │   ├── article.ts            # Article, ContentKind, FeedCategory & API response interfaces
│   │   ├── navigation.ts         # RootTabParamList, RootStackParamList & typed screen props
│   │   ├── theme.ts              # ThemeMode and ThemeColors types
│   │   └── index.ts              # Shared type exports
│   └── utils/
│       ├── date.ts               # Greeting, edition date & timestamp formatters
│       ├── filterArticles.ts     # Search filtering, suggestions, category labels & related stories
│       ├── haptics.ts            # Cross-platform safe haptic feedback helpers
│       ├── readingTime.ts        # Reading time estimate helper
│       └── shareArticle.ts       # Cross-platform native Share & Web Share helper
├── assets/                       # App icons and splash assets
└── docs/
    └── screenshots/              # App screenshots showcased in README
```

## Setup & Running Locally

### Prerequisites

- Node.js (v20+ recommended) and npm
- [Expo Go](https://expo.dev/go) installed on your iOS or Android device

### Installation & Start

```bash
# 1. Install dependencies
npm install

# 2. Start the Expo development server
npx expo start
```

### Testing with Expo Go

1. Make sure your phone and development machine are on the same Wi-Fi network (or pass `--tunnel` to `npx expo start --tunnel` if behind a strict firewall).
2. Open **Expo Go** on Android (or the Camera app / Expo Go on iOS).
3. Scan the QR code displayed in the terminal to launch **LocalNews** on your device.

### Verification Commands

```bash
npx tsc --noEmit          # TypeScript strict typecheck
npm run lint              # ESLint checks via expo lint
npx expo-doctor           # Expo SDK & dependency health checks
npx expo export -p web    # Build production web bundle to dist/
```

## Standalone Android Deployment (EAS Build)

**LocalNews** is configured for cloud Android builds using [Expo Application Services (EAS)](https://docs.expo.dev/build/introduction/) without requiring Android Studio locally (`android.package`: `com.aniketkumar.localnews`).

### 1. EAS Build Setup

```bash
# Install project dependencies
npm install

# Install EAS CLI globally
npm install -g eas-cli

# Sign in with your Expo account (create one free at https://expo.dev)
eas login

# Link/verify EAS project configuration (creates/updates extra.eas.projectId in app.json)
eas build:configure
```

### 2. Generate a Downloadable Android APK (`preview` profile)

The `preview` profile in `eas.json` uses `"distribution": "internal"` and `"android": { "buildType": "apk" }` to produce a standalone `.apk` file anyone can install directly:

```bash
eas build --platform android --profile preview
```

Once the cloud build finishes:
1. Open the build URL printed in your terminal (or visit your project on [expo.dev](https://expo.dev)).
2. Click **Download** to get the `.apk` file, or scan the QR code directly from an Android phone.
3. Share the Expo build link or `.apk` file directly with testers or recruiters.

### 3. Generate a Google Play Store AAB (`production` profile)

The `production` profile in `eas.json` uses `"android": { "buildType": "app-bundle" }` to generate a signed `.aab` bundle for Google Play Console:

```bash
eas build --platform android --profile production
```

### 4. Installing the APK on an Android Device

1. Download the `.apk` on your Android phone (or open the EAS build QR/download link).
2. Tap the `.apk` notification or open it from your **Files / Downloads** app.
3. If Android prompts **"For your security, your phone isn't allowed to install unknown apps from this source"**, tap **Settings → Allow from this source**, then return and tap **Install**.
4. Tap **Open** — **LocalNews** runs independently without Expo Go or `npx expo start`.

### 5. Updating the App Version for New Releases

Before building a new release (especially for Google Play Store uploads), update both version fields in `app.json`:

- `"expo.version"` — user-visible semantic version (e.g., `"1.0.0"` → `"1.0.1"` or `"1.1.0"`).
- `"expo.android.versionCode"` — integer build number that must strictly increase on every Google Play upload (e.g., `1` → `2`).

### 6. Troubleshooting Android Builds & Installs

- **"App not installed" / signature conflict**: If an older build with `com.aniketkumar.localnews` signed by a different keystore is already installed, uninstall the previous **LocalNews** app before installing the new `.apk`.
- **Google Play Protect warning on sideloaded APK**: Internal preview APKs aren't downloaded from Play Store, so Play Protect may show a prompt — tap **More details → Install anyway** for your trusted preview build.
- **EAS asks for project ID or login**: Run `eas login` and `eas build:configure` once to attach `extra.eas.projectId` to `app.json` (and let EAS generate/manage your Android Keystore when prompted).
- **Network timeout loading news on device**: Confirm the phone has internet access; if offline, **LocalNews** automatically falls back to cached articles stored on-device and displays an offline banner with a **Retry** button.

## Screenshots

| News Feed (`HomeScreen`) | Article Detail (`DetailScreen`) |
| :---: | :---: |
| <img src="./docs/screenshots/home-feed.png" alt="LocalNews Home Feed" width="280" /> | <img src="./docs/screenshots/article-detail.png" alt="LocalNews Article Detail" width="280" /> |

### Search Focus State (`SearchBar`)

<img src="./docs/screenshots/search-focus.png" alt="LocalNews Focused Search Bar" width="460" />

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.
