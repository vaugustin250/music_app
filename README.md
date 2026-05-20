# 🎵 MusicApp — Spotify-Inspired React Native App

A production-quality mobile app built with React Native (CLI), TypeScript, and Redux — featuring a Spotify-inspired dark UI, album/track browsing, search, infinite scroll, and offline persistence.

---

## App Functionality

The app has **3 screens** with full navigation:

| Screen | Description |
|---|---|
| **Home** | Personalized feed — Featured banner, New Releases grid, Top Tracks list |
| **Search** | Live search across albums and tracks with debounced API calls |
| **Detail** | Album detail — full track listing, artist info, play simulation |

**Core features:**
- Browse albums and tracks from the [iTunes Search API](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTunesSearchAPI/index.html) (free, no key required)
- Search with 300ms debounce — searches albums and tracks simultaneously
- Infinite scroll / pagination on the Home feed and Search results
- Redux-managed global state (albums, tracks, search, player)
- AsyncStorage persistence — data survives app kills and restarts
- Full app lifecycle handling (foreground, background, killed)
- Mini player bar persists across navigation while a track is "playing"

---

## How to Run

### Prerequisites

```bash
node >= 18
ruby >= 2.7  (iOS)
Xcode >= 14  (iOS)
Android Studio + SDK 33+  (Android)
CocoaPods    (iOS)
```

### Install

```bash
git clone <repo-url>
cd MusicApp
npm install

# iOS only
cd ios && pod install && cd ..
```

### Run

```bash
# Android
npm run android

# iOS
npm run ios

# Start Metro bundler separately (optional)
npm start
```

### TypeScript check

```bash
npm run type-check
```

### Lint

```bash
npm run lint
```

---

## Project Structure

```
src/
├── screens/
│   ├── HomeScreen.tsx          # Feed with featured + new releases + top tracks
│   ├── SearchScreen.tsx        # Debounced search with dual-mode results
│   └── AlbumDetailScreen.tsx   # Full album view with track list
│
├── components/
│   ├── TrackRow.tsx            # Reusable track list item (memoized)
│   ├── AlbumCard.tsx           # Grid album card (memoized)
│   ├── MiniPlayer.tsx          # Persistent bottom player bar
│   ├── SkeletonLoader.tsx      # Skeleton screens for loading states
│   └── ErrorBanner.tsx         # Retry-able inline error component
│
├── redux/
│   ├── store/
│   │   └── index.ts            # Store setup with redux-persist
│   └── slices/
│       ├── albumsSlice.ts      # Albums: fetch, paginate, cache
│       ├── searchSlice.ts      # Search state + debounce coordination
│       ├── playerSlice.ts      # Now-playing track state
│       └── lifecycleSlice.ts   # App state (active/background/inactive)
│
├── services/
│   └── itunesApi.ts            # All API calls, typed, with error handling
│
├── hooks/
│   ├── useDebounce.ts          # Generic debounce hook
│   ├── useAppLifecycle.ts      # AppState listener → dispatches lifecycle actions
│   └── useInfiniteScroll.ts    # FlatList onEndReached + loading gate
│
├── navigation/
│   └── AppNavigator.tsx        # Stack + Tab navigator config
│
├── types/
│   └── index.ts                # Shared TypeScript interfaces
│
└── utils/
    ├── storage.ts              # AsyncStorage helpers (typed get/set/clear)
    └── formatters.ts           # Duration, date, number formatters
```

---

## Key Technical Decisions

### 1. iTunes Search API — no auth required
The iTunes Search API is completely free with no API key. It returns real album art, track names, artist info, and preview URLs — making it ideal for a portfolio demo that needs to look and feel real without backend setup.

### 2. Redux + redux-persist for state + storage
Redux Toolkit is used for all global state. `redux-persist` with `AsyncStorage` as the adapter handles persistence automatically — the entire Redux store is serialized on every state change. This means after an app kill and relaunch, the last viewed albums and search results are immediately available before any network call completes.

```ts
// store/index.ts
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['albums', 'player'], // only persist what matters
};
```

Whitelisting is intentional — `search` state is not persisted (stale search results on reopen would be confusing UX).

### 3. FlatList for all lists — no ScrollView for data
Every list in the app uses `FlatList` or `SectionList` with:
- `keyExtractor` on a stable unique ID
- `getItemLayout` where item height is fixed (avoids layout recalculation)
- `removeClippedSubviews={true}` for Android memory savings
- `maxToRenderPerBatch={10}` and `windowSize={5}` to reduce off-screen renders

ScrollView is only used inside AlbumDetail for the header area above the track list.

### 4. Debounced search at the hook level
Search input triggers a `useDebounce(query, 300)` hook. The actual API call only fires when the debounced value settles. This avoids hammering the iTunes API on every keystroke and prevents race conditions where a slower earlier request resolves after a faster later one.

Race conditions are further prevented by storing a `requestId` in the slice — results from outdated requests are discarded.

### 5. Pagination via offset
iTunes API supports `limit` and `offset` parameters. The `albumsSlice` tracks `currentPage` and `hasMore`. `onEndReached` in the FlatList dispatches `fetchNextPage()` only when not already loading and `hasMore` is true — a simple gate that prevents duplicate requests.

### 6. App lifecycle with AppState
A custom `useAppLifecycle` hook subscribes to React Native's `AppState` API:
- **active → background**: dispatches `appBackgrounded` — could be used to pause timers, flush analytics, save unsaved state
- **background → active**: dispatches `appForegrounded` — triggers a soft refresh of stale data (if last fetch was >5 minutes ago)
- **killed state**: handled by redux-persist restoring state on next launch

### 7. Memoization strategy
- `TrackRow` and `AlbumCard` are wrapped in `React.memo` with custom equality checks on `id` only
- Selectors use `createSelector` (reselect) to avoid recomputing derived data
- Callbacks passed to list items are stable via `useCallback`

### 8. No third-party UI libraries
All UI is built from core React Native components: `View`, `Text`, `Image`, `TextInput`, `FlatList`, `Pressable`, `Animated`. Spotify-style visuals are achieved through:
- Dark theme CSS variables via a `theme.ts` constants file
- `LinearGradient` via `@react-native-community/blur` (a native module, not a UI library)
- `Animated.Value` for fade-ins and the mini player slide-up

---

## Improvements I'd Make With More Time

### Performance
- **Image caching**: Replace `<Image>` with `react-native-fast-image` for proper disk+memory caching of album art. The iTunes API returns high-res images that get re-fetched on every render in the current implementation.
- **Hermes optimizations**: Audit with the Flashlight profiler and address any JS thread drops.
- **List virtualization**: For very long search results, implement a `VirtualizedList` variant with dynamic item sizing.

### Features
- **Audio playback**: Integrate `react-native-track-player` for real 30-second preview playback (iTunes provides preview URLs).
- **Offline mode**: Detect `NetInfo.isConnected` and show a proper offline banner; serve cached Redux state gracefully.
- **Deep linking**: Add React Navigation deep link config so `musicapp://album/123` opens the detail screen directly.
- **Favorites**: Add a Favorites slice + screen, persisted via redux-persist.

### Code Quality
- **E2E tests**: Add Detox tests for the three main user flows (browse → detail, search → result, background → foreground).
- **Unit tests**: Jest + React Native Testing Library tests for all Redux slices and custom hooks.
- **Error boundaries**: Wrap each screen in a React error boundary with a graceful fallback UI.
- **Absolute imports**: Configure `babel-plugin-module-resolver` to replace `../../../components/` with `@components/`.

### UX
- **Skeleton screens**: Expand the current skeleton to match the exact layout of loaded content to prevent layout shift.
- **Pull-to-refresh**: Add `refreshControl` to the Home feed for manual refresh.
- **Haptic feedback**: Light haptics on track selection using `react-native-haptic-feedback`.

---

## Tech Stack Summary

| Concern | Choice | Why |
|---|---|---|
| Framework | React Native CLI | Full native control, no Expo abstraction |
| Language | TypeScript | Type safety, better IDE support, fewer runtime bugs |
| State | Redux Toolkit | Predictable, devtools, scales well |
| Persistence | redux-persist + AsyncStorage | Automatic, integrates with Redux, minimal boilerplate |
| Navigation | React Navigation v6 | Industry standard, typed, handles deep links |
| API | iTunes Search API | Free, no auth, real data |
| Lists | FlatList | Native-backed, virtualizes by default |
| Styling | StyleSheet.create | Zero runtime cost vs inline objects |
