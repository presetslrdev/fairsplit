# FairSplit — Architecture & Design Document

## 1. Understanding Summary

- **What:** FairSplit is a client-side Single Page Application (SPA) for tracking shared group expenses and computing the minimal set of transfers required to settle all debts.
- **Why:** Built as a Middle+ level team project for RS School Fullstack Engineering (*Team Project & Interview*), emphasizing clean domain modeling, predictable state management, and interview-ready unit testing.
- **For whom:** Pairs/teams splitting travel or household bills, and peer reviewers / mentors evaluating architecture and live-coding tests.
- **Key Features:**
  - Landing **"About Us"** (`#/about`) page describing the app, team members, and individual contributions.
  - Group & member management with built-in demo presets for instant walkthroughs.
  - Expense tracking with 3 split modes: `equal`, `exact`, and `shares`.
  - Net balance calculation and greedy minimum-cash-flow debt simplification (`simplifyDebts`).
  - Versioned `localStorage` persistence + JSON export/import with schema validation.
- **Constraints:** Vanilla TypeScript + Vite + Vitest (no UI framework), strict TypeScript, XSS-safe DOM rendering, RS School Git Convention.
- **Non-Goals:** No backend server, no OAuth/payment integrations, no live FX currency conversion across different currencies within one group.

## 2. Assumptions & Non-Functional Requirements

- **Precision:** All monetary values in the domain layer are represented as integer minor units (`Cents = number`) to eliminate IEEE-754 floating-point drift.
- **Performance:** Balance and debt settlement computation for up to 50 members and 1,000+ expenses completes synchronously in `< 5ms`.
- **Security:** User-provided strings (member names, expense titles, group names) are never interpolated into `innerHTML`; DOM nodes are constructed via `textContent` and safe element helpers. Imported JSON is validated before entering state.
- **Persistence:** `localStorage` stores a versioned envelope (`schemaVersion: 1`) with graceful fallback to initial state if storage is unavailable or corrupted.

## 3. Decision Log

| # | Decision | Alternatives Considered | Rationale |
|---|----------|------------------------|-----------|
| 1 | Layered Vanilla TS architecture (`domain`, `storage`, `store`, `router`, `ui`) | Event bus without central store; MVC with `innerHTML` templates | Isolates pure business logic for Vitest, avoids XSS risks, and cleanly splits work between two developers |
| 2 | Integer `Cents` representation | `number` floats; external `decimal.js` dependency | Zero runtime dependencies, deterministic remainder distribution, fast arithmetic |
| 3 | Greedy min-cash-flow (`simplifyDebts`) | Pairwise netting only; exact NP-hard subset-sum solver | Greedy pairing of max creditor & max debtor produces near-optimal transfers in $O(N \log N)$ with simple, explainable behavior |
| 4 | Hash-based SPA router (`#/about`, `#/groups`, `#/groups/:id`) | History API (`pushState`) | Works seamlessly on static hosts (GitHub Pages / Netlify) without server rewrite rules |

## 4. Architecture & Data Flow

```
UI Views (XSS-safe DOM) ──dispatch actions──▶ Store (Pub/Sub)
        ▲                                          │
        │ notify subscribers                       ▼
        └────────────────────────────────── Storage Adapter (localStorage + JSON)
                                                   │
Domain Layer (money, split, settlement) ◀──────────┘ (pure calculations)
```

## 5. Testing Strategy

- **Unit tests (Vitest):** `money.ts`, `split.ts`, `settlement.ts`, and `storage/schema.ts`.
- **Live-coding target:** `simplifyDebts` and `calculateExpenseShares` — deterministic pure functions with rich edge cases (empty inputs, zero-sum cycles, remainder cents, inactive/unknown payer validation).
