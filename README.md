# SpendSmart – Expense Tracker App 💸

**Course:** ITS 2127 – Advanced Mobile Developer (Final Project)
**Stack:** React Native · Expo SDK 58 · Expo Router · TypeScript · Firebase Auth + Firestore

SpendSmart helps you record every expense and income, see where your money goes,
and stay within a monthly budget. Data syncs in real time to the cloud and is
private to each user.

## Features

| Requirement | How it is met |
|---|---|
| **Authentication** | Firebase Auth (email + password); session persisted with AsyncStorage; routes guarded with `Stack.Protected` |
| **CRUD** | Create / Read / Update / Delete of **Transactions** in Cloud Firestore (`users/{uid}/transactions`) |
| **State management** | React Context + `useReducer` (`AuthContext`, `TransactionsContext`) with loading / error states |
| **Navigation** | Expo Router: bottom Tabs (Home, Add, Stats, Profile) + Stack (modal form, camera) |
| **Native device APIs** | Camera (`expo-camera`) and gallery (`expo-image-picker`) for **optional** receipts, local notifications (`expo-notifications`) for budget alerts |
| **Extras** | Monthly budget with progress bar, 80% / 100% budget notifications, category breakdown with month switcher, Expense / Income filter |
| **Performance** | `FlatList` virtualisation, `React.memo` rows, stable callbacks, `useMemo` totals, compressed receipt images |

### How it works
- **Home** – total balance, this month's income/expense, budget progress, transaction list (tap a row to edit or delete).
- **Add** – expense/income toggle, amount, category, note, date, *optional* receipt photo.
- **Stats** – spending per category for any month.
- **Profile** – set the monthly budget, sign out.
- A notification is sent when this month's spending crosses **80%** of the budget and again when it goes **over 100%**.

## Architecture (4 layers)

```
Presentation  ->  Business  ->  Persistence  ->  Data (Database)
screens, UI,      services &    repositories     Firebase connection,
UI state          rules         (CRUD)           Firestore / Auth
```

```
src/
├── app/            # PRESENTATION: Expo Router screens
├── components/     # PRESENTATION: reusable UI
├── context/        # PRESENTATION: global state (AuthContext, TransactionsContext)
├── business/       # BUSINESS
│   ├── services/   #   auth, transaction, budget, receipt, notification services
│   └── rules/      #   pure rules: balance, budget alert, validation, dates
├── persistence/    # PERSISTENCE: repositories (Firestore CRUD, auth, settings)
├── database/       # DATA: Firebase connection (Auth + Firestore)
├── models/         # entities: Transaction, AppUser
├── constants/      # theme, category icons
├── utils/          # display formatting
└── ARCHITECTURE.md # diagram, dependency rules, data flow
```

Check the layer rules any time with `npm run check:arch`.
See [`src/ARCHITECTURE.md`](./src/ARCHITECTURE.md) for the diagram and an example data flow.

## Setup & run

### 1. Prerequisites
- Node.js 20+
- A free [Firebase](https://console.firebase.google.com) project

### 2. Firebase configuration
1. Create a Firebase project.
2. **Build → Authentication → Sign-in method →** enable **Email/Password**.
3. **Build → Firestore Database →** create a database.
4. **Firestore → Rules:** paste the contents of [`firestore.rules`](./firestore.rules) and publish.
5. **Project settings → Your apps → Add app → Web (`</>`)** and copy the config values.

### 3. Install and add your keys
```bash
npm install
cp .env.example .env      # then fill in the six EXPO_PUBLIC_FIREBASE_* values
```

### 4. Run
```bash
npx expo start
```
Scan the QR code with **Expo Go**, or press `a` for an Android emulator.
Notifications and camera work best in a development build / on a real device:
`npx expo run:android` or `eas build --profile development`.

### 5. Checks
```bash
npm run typecheck
npm run lint
npm run check:arch   # verifies the 4-layer architecture
```

## Building the Android APK

1. `npm i -g eas-cli && eas login`
2. In [`eas.json`](./eas.json), replace the `REPLACE_ME` values in the `preview` profile with your Firebase config
   (these web keys are not secret; Firestore rules protect the data).
3. `eas build --platform android --profile preview`
4. Download the `.apk` from the link EAS prints and install it on your phone.

## Data model

```ts
Transaction {
  id, type: "expense" | "income", amount, category, note,
  date,          // when it happened
  receipt,       // optional compressed JPEG data URI (≈800px)
  createdAt, updatedAt
}
```
Receipts are compressed and stored inside the Firestore document, so no paid Firebase Storage plan is needed.
The monthly budget lives in `users/{uid}/settings/main`.

## Security
Firestore rules let a signed-in user read and write **only** documents under their own `users/{uid}/` path.

## Author
Built for the ITS 2127 final examination by *<your name>*.
