# SpendSmart – 4-Layer Architecture

The app follows the classic **layered architecture**. Each layer has one job and
only talks to the layer directly **below** it.

```
┌─────────────────────────────────────────────────────────────┐
│ 1. PRESENTATION LAYER                                       │
│    src/app  src/components  src/context                     │
│    Screens, navigation, reusable UI and UI state            │
│    (React Context). Shows data and handles user input.      │
└──────────────────────────────┬──────────────────────────────┘
                               │ calls
┌──────────────────────────────▼──────────────────────────────┐
│ 2. BUSINESS LAYER                                           │
│    src/business/services   src/business/rules               │
│    The app's logic: validation, balance, budget alerts,     │
│    notifications, receipt handling.                         │
└──────────────────────────────┬──────────────────────────────┘
                               │ calls
┌──────────────────────────────▼──────────────────────────────┐
│ 3. PERSISTENCE LAYER                                        │
│    src/persistence                                          │
│    Repositories: save / read / update / delete data         │
│    (Create-Read-Update-Delete) and map Firebase errors.     │
└──────────────────────────────┬──────────────────────────────┘
                               │ uses
┌──────────────────────────────▼──────────────────────────────┐
│ 4. DATA LAYER (DATABASE)                                    │
│    src/database/firebase.ts  +  Cloud Firestore / Auth      │
│    The database itself and its connection / configuration.  │
│    Security rules: firestore.rules                          │
└─────────────────────────────────────────────────────────────┘

Cross-cutting (usable by every layer):
  src/models      entities (Transaction, AppUser)
  src/constants   theme, category icons/colours
  src/utils       display formatting
```

## What lives where

| Layer | Folder | Contents |
|---|---|---|
| Presentation | `app/` | Expo Router screens: login, register, forgot password, home, stats, profile, transaction form, camera |
| | `components/` | Button, Input, TransactionRow, EmptyState, AuthHero … |
| | `context/` | `AuthContext`, `TransactionsContext` – global state (`useReducer`), loading / error |
| Business | `business/services/` | `authService`, `transactionService`, `budgetService`, `receiptService`, `notificationService` |
| | `business/rules/` | Pure functions: `summary` (balance, totals, grouping), `budget` (80% / 100% alert), `validation`, `dates` |
| Persistence | `persistence/` | `transactionRepository`, `settingsRepository`, `authRepository` |
| Data | `database/` | `firebase.ts` – Firebase app, Auth, Firestore connection |

## Dependency rules

| Layer | May use | Must NOT use |
|---|---|---|
| Presentation | business (rules), models, shared | persistence, database, Firebase / device SDKs |
| Business | persistence, models, shared | database, Firebase, React |
| Persistence | database, models, shared | business, React |
| Data | – | everything above |

Extra rules
- `business/rules` are **pure functions** (no imports except models) so they are easy to test.
- Screens and components use services **through `src/context`**, never directly.

These rules are checked automatically: `npm run check:arch`
(`scripts/check-architecture.js` scans every import and fails on a violation).

## Example – "add an expense"

1. **Presentation** – `transaction/form.tsx` collects the input and calls `addTransaction()` from `TransactionsContext`.
2. **Presentation (state)** – the context passes the current list and budget to **`transactionService.addTransaction()`**.
3. **Business** – the service validates the amount, asks the **`getBudgetAlert()`** rule whether 80 % / 100 % was crossed, and sends a notification through `notificationService`.
4. **Persistence** – the service calls **`transactionRepository.createTransaction()`**, which writes the document.
5. **Data** – the repository uses the Firestore connection from **`database/firebase.ts`**.
6. Firestore's live listener returns the new list: Data → Persistence → Business → context state → screens re-render.

## Why this design

- **Separation of concerns** – UI, logic, data access and storage are independent.
- **Replaceable** – switching Firebase to a REST API only changes `persistence/` and `database/`.
- **Testable** – business rules are plain functions without React or a database.
