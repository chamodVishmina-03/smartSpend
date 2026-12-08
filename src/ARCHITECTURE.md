# SpendSmart – Layered Architecture

The app is split into layers. Each layer has one job and may only depend on the
layers **below** it, so the UI never talks to Firebase directly and the business
rules can be tested without React or a database.

```
┌──────────────────────────────────────────────────────────────┐
│ 1. PRESENTATION   src/app/**   src/components/**             │
│    Screens, navigation, reusable UI. Shows data, handles taps.│
└───────────────────────────────┬──────────────────────────────┘
                                │ calls
┌───────────────────────────────▼──────────────────────────────┐
│ 2. APPLICATION    src/context/**                             │
│    AuthContext, TransactionsContext (React Context +          │
│    useReducer). Holds global state, loading/error, and       │
│    coordinates the other layers (e.g. budget alert flow).    │
└───────────┬───────────────────────────────────┬──────────────┘
            │ uses                              │ uses
┌───────────▼────────────────┐   ┌──────────────▼──────────────┐
│ 3. DOMAIN   src/domain/**  │   │ 4. DATA      src/data/**    │
│  Pure TypeScript:          │   │  Repositories (CRUD):       │
│  models + business rules   │◄──┤  transactionRepository      │
│  (balance, budget alert,   │   │  settingsRepository         │
│  summaries, validation)    │   │  authRepository             │
└────────────────────────────┘   └──────────────┬──────────────┘
                                                │ uses
┌───────────────────────────────────────────────▼──────────────┐
│ 5. INFRASTRUCTURE   src/infrastructure/**                    │
│    Firebase initialisation, notifications, camera/gallery    │
│    helpers – the only code that touches SDKs & device APIs.  │
└──────────────────────────────────────────────────────────────┘

Shared (any layer may use): src/constants (theme, icons), src/utils (formatting)
```

## Dependency rules

| Layer | May import | Must NOT import |
|---|---|---|
| Presentation (`app`, `components`) | context, domain, constants, utils | data, infrastructure |
| Application (`context`) | data, domain, infrastructure, utils | app, components |
| Domain | domain only | everything else (no React, no Firebase) |
| Data | domain, infrastructure | context, app, components |
| Infrastructure | external SDKs only | all app layers |

## Where things live

| Concern | File |
|---|---|
| Transaction / user models, categories | `domain/models/*` |
| Balance, month totals, category breakdown, filters | `domain/rules/summary.ts` |
| When to send a budget notification (80% / 100%) | `domain/rules/budget.ts` |
| Amount, budget, email, password validation | `domain/rules/validation.ts` |
| Firestore CRUD + live listener | `data/transactionRepository.ts` |
| Monthly budget storage | `data/settingsRepository.ts` |
| Firebase Auth + friendly error messages | `data/authRepository.ts` |
| Global state and reducers | `context/*` |
| Firebase init (Auth persistence, Firestore) | `infrastructure/firebase.ts` |
| Local notifications | `infrastructure/notifications.ts` |
| Gallery picker, image compression | `infrastructure/device.ts` |
| Screens (Expo Router) | `app/**` |

## Example data flow – "add an expense"

1. `app/(app)/transaction/form.tsx` validates input with `domain/rules/validation` and calls `addTransaction()`.
2. `context/TransactionsContext` forwards the request to `data/transactionRepository.createTransaction()`.
3. The repository writes to Firestore through `infrastructure/firebase`.
4. Firestore's live listener pushes the new list back; the reducer updates state and every screen re-renders.
5. The context asks `domain/rules/budget.getBudgetAlert()` whether a threshold was crossed and, if so, calls `infrastructure/notifications.sendBudgetAlert()`.

## Why this design

- **Testable** – business rules are plain functions with no framework.
- **Replaceable** – switching Firebase to a REST API only changes `data/` and `infrastructure/`.
- **Readable** – screens contain layout and interaction, not calculations or database code.
