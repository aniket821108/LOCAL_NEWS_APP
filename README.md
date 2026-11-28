# LocalNews

A fast, clean mobile news reader inspired by regional Indian news and classifieds apps, built with React Native, Expo, and TypeScript.

**Live Web Demo:** [https://localnewsapp.vercel.app](https://localnewsapp.vercel.app)

## Features

- **Curated News Feed (`HomeScreen`)**: Displays live articles fetched from the Spaceflight News API v4 (`?limit=20`) in a smooth `FlatList` with rounded editorial cards, cover images (with fallback placeholders), source badges, and relative timestamps.
- **Client-Side Title Search (`SearchBar`)**: Instant headline filtering by article title with a one-tap clear action and empty-search feedback.
- **Pull-to-Refresh**: Swipe down on the feed to reload the latest stories.
- **Article Detail Reader (`DetailScreen`)**: Tap any card to view the full cover image, publication source, timestamp, author attribution (when available), complete summary, and a **Read Full Article** button powered by `Linking.openURL`.
- **Loading & Error States (`ErrorView`)**: Displays a centered `ActivityIndicator` during initial loading and a friendly error screen with a **Retry** button on network or server failures (plus an inline retry banner if a refresh fails while articles are already loaded).
- **Clean Mobile UI**: Consistent spacing, subtle card elevation, safe-area awareness, and a high-contrast dark-text-on-white theme with warm vermilion editorial accents.

## Tech Stack

- **Framework**: React Native (`0.88.1`) with Expo (`~58.1.0`)
- **Language**: TypeScript (`~6.0.3`, strict mode)
- **Navigation**: `@react-navigation/native` (`^7.5.2`) & `@react-navigation/native-stack` (`^7.21.1`)
- **UI & Platform**: `react-native-safe-area-context`, `react-native-screens`, `@expo/vector-icons`, `expo-font`, `expo-status-bar`, `react-native-web`
- **News API**: [Spaceflight News API v4](https://api.spaceflightnewsapi.net/v4/articles/?limit=20) (free, no API key required)
- **Web Deployment**: Vercel (`vercel.json` with `npx expo export -p web`)

## Project Structure

```text
├── App.tsx                       # Root NavigationContainer and native-stack setup
├── vercel.json                   # Vercel SPA build & rewrite configuration for Expo Web
├── src/
│   ├── api/
│   │   └── newsApi.ts            # Typed Spaceflight News API client with timeout & error handling
│   ├── components/
│   │   ├── ArticleImage.tsx      # Image wrapper with graceful fallback UI
│   │   ├── ErrorView.tsx         # Friendly error state with Retry action
│   │   ├── NewsCard.tsx          # Rounded feed card (image, source, date, title)
│   │   └── SearchBar.tsx         # Top search input for client-side title filtering
│   ├── screens/
│   │   ├── DetailScreen.tsx      # Full article view and external "Read Full Article" CTA
│   │   └── HomeScreen.tsx        # News feed with search, pull-to-refresh, loading & error states
│   ├── theme/
│   │   └── tokens.ts             # Shared colors, spacing, border radii, and shadow tokens
│   ├── types/
│   │   ├── article.ts            # Article and API response interfaces
│   │   ├── navigation.ts         # RootStackParamList and typed screen props
│   │   └── index.ts              # Shared type exports
│   └── utils/
│       ├── date.ts               # Relative and full timestamp formatting helpers
│       └── filterArticles.ts     # Client-side title filter helper
└── assets/                       # App icons and splash assets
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
npx tsc --noEmit   # TypeScript typecheck
npm run lint       # ESLint checks via expo lint
npx expo-doctor    # Expo SDK & dependency health checks
```

## Screenshots

> Replace the placeholders below with device screenshots after running in Expo Go.

| News Feed (`HomeScreen`) | Search Filter | Article Detail (`DetailScreen`) | Error & Retry (`ErrorView`) |
| :---: | :---: | :---: | :---: |
| ![Home Feed Placeholder](./assets/icon.png) | ![Search Filter Placeholder](./assets/icon.png) | ![Article Detail Placeholder](./assets/icon.png) | ![Error State Placeholder](./assets/icon.png) |
| *Placeholder — News Feed* | *Placeholder — Client-Side Search* | *Placeholder — Article Reader* | *Placeholder — Friendly Retry State* |

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.
