# TripSnap – Travel Journal App ✈️📸

**Course:** ITS 2127 – Advanced Mobile Developer (Final Project)
**Stack:** React Native · Expo SDK 58 · Expo Router · TypeScript · Firebase Auth + Firestore

TripSnap lets travellers keep a personal journal of their trips. Each entry holds a
photo, title, category, place (auto-filled from GPS) and notes. Entries sync in real
time to the cloud and are private to each user.

## Features

| Requirement | How it is met |
|---|---|
| **Authentication** | Firebase Auth (email + password), session persisted with AsyncStorage, routes guarded with `Stack.Protected` |
| **CRUD** | Create / Read / Update / Delete of **Entries** in Cloud Firestore (`users/{uid}/entries`) |
| **State management** | React Context + `useReducer` (`AuthContext`, `EntriesContext`) with loading / error states |
| **Navigation** | Expo Router: Stack (auth, detail, modal form, camera) + bottom Tabs (Journal, Favorites, Profile) |
| **Native device APIs** | Camera (`expo-camera`), Geolocation + reverse geocoding (`expo-location`), Photo library (`expo-image-picker`) |
| **Extras** | Search + category filter, favorites, real-time sync, image compression, open place in Maps |
| **Performance** | `FlatList` virtualisation, `React.memo` cards, stable callbacks, `useMemo` filtering, `expo-image` caching |

## Project structure

```
src/
├── app/                    # Expo Router screens (file-based routes)
│   ├── _layout.tsx         # Providers + auth-protected root stack
│   ├── (auth)/             # login, register
│   └── (app)/
│       ├── (tabs)/         # index (journal), favorites, profile
│       ├── entry/[id].tsx  # entry detail (Read / Delete)
│       ├── entry/form.tsx  # create + edit form
│       └── camera.tsx      # camera modal
├── components/             # Button, Input, EntryCard, EntryList, EmptyState …
├── context/                # AuthContext, EntriesContext
├── services/               # entries.ts (Firestore CRUD), device.ts (camera/GPS helpers)
├── config/firebase.ts      # Firebase initialisation
├── constants/theme.ts      # colours, spacing
├── types/entry.ts          # data model
└── utils/format.ts
```

## Setup & run

### 1. Prerequisites
- Node.js 20+
- A free [Firebase](https://console.firebase.google.com) project

### 2. Firebase configuration
1. Create a Firebase project.
2. **Build → Authentication → Sign-in method →** enable **Email/Password**.
3. **Build → Firestore Database →** create a database.
4. In **Firestore → Rules**, paste the contents of [`firestore.rules`](./firestore.rules) and publish.
5. **Project settings → Your apps → Add app → Web (`</>`)** and copy the config values.

### 3. Install and add your keys
```bash
npm install
cp .env.example .env      # then fill in the six EXPO_PUBLIC_FIREBASE_* values
```

### 4. Run the app
```bash
npx expo start
```
Scan the QR code with **Expo Go** on your phone, or press `a` for an Android emulator.
(Camera and location work best on a real device.)

> If Expo Go shows a native-module error, create a development build instead:
> `npx expo run:android` or `eas build --profile development`.

### 5. Type-check and lint
```bash
npm run typecheck
npm run lint
```

## Building the Android APK

1. Install and log in to EAS: `npm i -g eas-cli && eas login`
2. In [`eas.json`](./eas.json), replace the `REPLACE_ME` values in the `preview` profile
   with your Firebase config (these web keys are not secret; Firestore rules protect the data).
3. Build:
   ```bash
   eas build --platform android --profile preview
   ```
4. Download the `.apk` from the link EAS prints and install it on your phone.

## Data model

```ts
Entry {
  id, title, notes, category, placeName,
  latitude, longitude,
  photo,        // compressed JPEG data URI (≈800px, quality 0.5)
  favorite, createdAt, updatedAt
}
```

Photos are compressed and stored inside the Firestore document so no paid Firebase
Storage plan is required.

## Security
Firestore rules allow a signed-in user to read and write **only** their own
`users/{uid}/entries` documents.

## Author
Built for the ITS 2127 final examination by *<your name>*.
