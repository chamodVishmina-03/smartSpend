# SpendSmart – Personal Expense Tracker

SpendSmart is a React Native mobile application for tracking personal income and expenses. Users can create an account, record transactions, view their spending summary, set a monthly budget, and attach receipt photos to transactions.






## Project Information

- **Project:** SpendSmart
- **Course:** ITS 2127 – Advanced Mobile Developer (Final Project)
- **Platform:** Android and iOS (Expo also provides a web development target)
- **Language:** TypeScript
- **Framework:** React Native
- **Development platform:** Expo SDK 58
- **Navigation:** Expo Router
- **Backend services:** Firebase Authentication and Cloud Firestore







## Main Features

| Feature | Description |
|---|---|
| User registration and login | Create an account and sign in using an email address and password. |
| Password reset | Request a password-reset email through Firebase Authentication. |
| Income and expense tracking | Record transactions as either income or expenses. |
| Transaction management | Create, view, edit, and delete transactions. |
| Home dashboard | View the current balance, income, expenses, budget progress, and recent transactions. |
| Statistics | Review spending by category and switch the selected month. |
| Monthly budget | Set and update a monthly spending budget. |
| Budget notifications | Receive a warning when spending crosses 80% of the budget and an alert when the budget is exceeded. |
| Receipt attachments | Capture a receipt using the camera or select an image from the gallery. |
| Cloud data | Store user transactions and budget settings in Cloud Firestore. |





## Technology Stack

- **React Native:** Builds the mobile user interface using React components.
- **TypeScript:** Adds static types to the application code.
- **Expo:** Provides the development environment and native device integrations.
- **Expo Router:** Handles file-based navigation, including tab and stack navigation.
- **Firebase Authentication:** Handles email/password registration, login, logout, and password reset.
- **Cloud Firestore:** Stores transactions and monthly budget settings and synchronizes updates.
- **AsyncStorage:** Persists the Firebase authentication session on native platforms.
- **Expo Camera:** Captures receipt photos.
- **Expo Image Picker:** Selects receipt photos from the device gallery.
- **Expo Image Manipulator:** Resizes and compresses receipt images.
- **Expo Notifications:** Displays local budget notifications.











## Application Screens

- **Login:** Sign in to an existing account.
- **Register:** Create a new account.
- **Forgot Password:** Request a password-reset email.
- **Home:** View balance information, monthly totals, budget progress, and transactions.
- **Add Transaction:** Enter an income or expense, including its amount, category, note, date, and optional receipt.
- **Statistics:** View category-based spending information for a selected month.
- **Profile:** View account information, manage the monthly budget, and sign out.
- **Camera:** Capture a receipt image and return it to the transaction form.









## Project Structure

```text
spendsmart/
├── assets/
│   └── images/                 # App icon, splash screen, and image assets
├── scripts/
│   └── check-architecture.js   # Architecture import-rule checker
├── src/
│   ├── app/                    # Expo Router screens and navigation layouts
│   │   ├── (app)/
│   │   │   ├── (tabs)/
│   │   │   │   ├── home.tsx
│   │   │   │   ├── add.tsx
│   │   │   │   ├── stats.tsx
│   │   │   │   └── profile.tsx
│   │   │   ├── camera.tsx
│   │   │   └── transaction/
│   │   │       └── form.tsx
│   │   ├── (auth)/
│   │   │   ├── login.tsx
│   │   │   ├── register.tsx
│   │   │   └── forgot-password.tsx
│   │     ├── _layout.tsx
│   │   └── index.tsx
│   ├── business/
│   │   ├── rules/              # Validation, dates, budget, and summary rules
│   │   └── services/           # Authentication, transaction, budget, receipt,
│   │                            # and notification operations
│   ├── components/             # Reusable UI components
│   ├── constants/              # Theme and category icon definitions
│   ├── context/                # Shared authentication and transaction state
│   ├── database/
│   │   └── firebase.ts         # Firebase app, Auth, and Firestore setup
│   ├── models/                 # TypeScript data models
│   ├── repository/              # Firebase data-access operations
│   ├── utils/                  # Shared formatting utilities
│   └── ARCHITECTURE.md         # Architecture notes
├── .env.example                # Required Firebase environment variable names
├── app.json                   # Expo application configuration
├── eas.json                   # EAS Build profiles
├── firestore.rules            # Firestore security rules
├── package.json
└── tsconfig.json
```









## Architecture

The application separates the user interface, business operations, data access, and database connection.

```text
Presentation Layer
(app, components, context)
          |
          v
Business Layer
(services and rules)
          |
          v
Repository Layer
(Firebase data access)
          |
          v
Data Layer
(database/firebase.ts)
          |
          v
Firebase Authentication and Cloud Firestore
```






### Layer responsibilities

1. **Presentation:** Screens, reusable components, navigation, and application state.
2. **Business:** Validates input and coordinates transaction, budget, receipt, and notification operations.
3. **Repository:** Performs Firebase Authentication and Firestore data-access operations.
4. **Data:** Configures the Firebase application, Authentication, and Firestore connection.

The `models`, `constants`, and `utils` folders contain shared types and helpers.

For more details, see [`src/ARCHITECTURE.md`](src/ARCHITECTURE.md).






## Getting Started

### 1. Prerequisites

Install the following tools:

- Node.js (the project should be used with a current Node.js LTS release)
- npm
- Expo Go for device testing, or Android Studio for an Android emulator
- A Firebase account and a Firebase project

### 2. Install dependencies

Open a terminal in the project root folder and run:

```bash
npm install
```

### 3. Configure Firebase

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Open **Authentication → Sign-in method** and enable **Email/Password**.
3. Create a **Cloud Firestore** database.
4. Open the project settings and register a Web App to obtain the Firebase configuration.
5. Review `firestore.rules` and publish the rules in the Firebase Console.

### 4. Configure environment variables

Create a `.env` file in the project root by copying `.env.example`.

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Add the values from your Firebase Web App configuration:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
```

Replace the example values with the values from your own Firebase project. Do not commit your real `.env` file to a public repository.




### 5. Start the application

```bash
npx expo start
```

Then:

- Scan the QR code using Expo Go, where the required features are supported.
- Press `a` to open the Android emulator when it is configured.
- Press `w` to start the web development target.

Some native features, such as camera access and notifications, may require a development build or a physical device for complete testing.





## Useful Commands

| Command | Purpose |
|---|---|
| `npm install` | Install project dependencies. |
| `npx expo start` | Start the Expo development server. |
| `npm run android` | Build/run the native Android development app. |
| `npm run ios` | Build/run the native iOS development app (requires macOS and Xcode). |
| `npm run web` | Start the web development target. |
| `npm run lint` | Run ESLint checks. |
| `npm run typecheck` | Run the TypeScript compiler without generating output. |
| `npm run check:arch` | Run the project's architecture import-rule checker. |






## Firebase Data Structure

The application stores user-specific data under the authenticated user's UID.

```text
users/
└── {uid}/
    ├── transactions/
    │   └── {transactionId}
    └── settings/
        └── main
```

- Each transaction is stored in `users/{uid}/transactions/{transactionId}`.
- The monthly budget is stored in `users/{uid}/settings/main`.
- The Firestore rules in `firestore.rules` restrict access so a signed-in user can read and write only documents under their own UID.







### Transaction fields

A transaction contains:

- `id` – Firestore document ID used by the application.
- `type` – `expense` or `income`.
- `amount` – transaction amount.
- `category` – selected transaction category.
- `note` – optional descriptive note.
- `date` – transaction date as a millisecond timestamp.
- `receipt` – optional compressed JPEG data URI.
- `createdAt` – creation timestamp.
- `updatedAt` – last update timestamp.

Receipt photos are resized to a maximum width of approximately 800 pixels and compressed before being stored in the transaction document.






## Budget Notification Behaviour

The application checks the monthly spending total when a new expense is added:

- At **80%** of the monthly budget, it sends a budget warning.
- When spending goes **over 100%** of the monthly budget, it sends a budget-exceeded notification.
- A monthly budget value of `0` means that the budget and its alerts are turned off.

Notifications require the relevant device permission. The application handles notification failures without interrupting the main transaction flow.







## Security Notes

- Keep `.env` out of source control.
- Configure Firestore rules before using the app with real user data.
- The supplied Firestore rules restrict each signed-in user to their own `users/{uid}/` data.
- Firebase client configuration values are used by the client application; Firestore Security Rules and Firebase Authentication must be configured correctly to protect user data.






## Project Scripts and Documentation

- [`src/ARCHITECTURE.md`](src/ARCHITECTURE.md) – architecture explanation and dependency rules.
- [`scripts/check-architecture.js`](scripts/check-architecture.js) – script used by `npm run check:arch`.
- [`firestore.rules`](firestore.rules) – Firestore access rules.
- [`.env.example`](.env.example) – required Firebase environment variable names.


