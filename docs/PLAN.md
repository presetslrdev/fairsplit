# FairSplit — Implementation Plan

- **Start Date:** 2026-11-18
- **Commit Convention:** [RS School Git Convention](https://rs.school/docs/git-convention)

## Milestones

1. **2026-11-18 — Project Setup & Architecture Docs**
   - `chore: initialize repository and tooling configuration`
   - `docs: add architecture design and implementation plan`
2. **2026-11-19 — HTML Shell & Base Styles**
   - `feat: add base html shell and design tokens`
3. **2026-11-20 — Domain Types & Money Utilities**
   - `feat(domain): add core types and integer cents money helpers`
   - `test(domain): add unit tests for money parsing and formatting`
4. **2026-11-21 — Expense Splitting Logic**
   - `feat(domain): implement equal, exact, and shares expense splitting`
   - `test(domain): cover split modes and remainder distribution`
5. **2026-11-22 — Debt Simplification & Balance Calculation**
   - `feat(domain): implement net balances and simplifyDebts algorithm`
   - `test(domain): add edge case tests for debt simplification`
6. **2026-11-23 — Versioned Storage & JSON Validation**
   - `feat(storage): implement versioned localStorage adapter and json schema validator`
   - `test(storage): add validation and migration tests`
7. **2026-11-24 — Reactive Store & Hash Router**
   - `feat(store): implement typed pub-sub store with persistence`
   - `feat(router): add hash-based spa router`
8. **2026-11-25 — Safe DOM Helpers, Layout & About Page**
   - `feat(ui): add xss-safe dom helpers and app shell navigation`
   - `feat(ui): implement landing about page with team contributions`
9. **2026-11-26 — Groups, Expenses & Settlement Views**
   - `feat(ui): implement groups list and demo presets`
   - `feat(ui): implement group workspace with expense form and debt settlement`
10. **2026-11-27 — Bugfixes & Refactoring**
    - `fix(domain): handle duplicate member ids and zero-amount expenses`
    - `fix(ui): preserve active group tab and improve form validation feedback`
    - `refactor(ui): extract reusable modal and toast helpers`
11. **2026-11-28 — CI/CD, Documentation & Final Polish**
    - `ci: add github actions workflow for lint, test, and build`
    - `docs: add project readme and submission template`
