# FairSplit — Учёт совместных расходов и оптимизация долгов

Учебный командный проект для курса **RS School Fullstack Engineering** ([Team Project & Interview](https://github.com/rolling-scopes-school/tasks/blob/master/fullstack-engineering/tasks/team-project-interview/README.md)).

## Возможности

- Стартовая страница **«О нас»** (`#/about`) с описанием проекта и вкладом участников команды.
- Управление группами и участниками, встроенный демо-пресет («Поездка в Сочи»).
- Три режима деления расхода: **поровну** (`equal`), **точными суммами** (`exact`) и **долями** (`shares`).
- Расчёт нетто-балансов и алгоритм минимизации количества переводов `simplifyDebts`.
- Версионированное сохранение в `localStorage` + экспорт/импорт состояния в JSON со строгой валидацией схемы.
- Защита от XSS (рендеринг без сырого `innerHTML`) и целочисленная арифметика в копейках/центах.

## Стек

- **TypeScript** (strict mode)
- **Vite** (сборка и dev-сервер)
- **Vitest** (unit-тесты доменного слоя, хранения и роутера)
- **ESLint + Prettier** (контроль качества кода)
- **GitHub Actions** (CI: lint, test, build)

## Команды

```bash
npm install        # установка зависимостей
npm run dev        # запуск dev-сервера
npm test           # запуск unit-тестов (Vitest)
npm run lint       # проверка ESLint
npm run build      # проверка типов (tsc --noEmit) и сборка Vite
```

## Live Coding на интервью

Ключевые функции для демонстрации и написания тестов на записи:
- `simplifyDebts(members, expenses)` в `src/domain/settlement.ts`
- `calculateExpenseShares(amountCents, split, validMemberIds)` в `src/domain/split.ts`

## Документация

- [Архитектура и Design Document](docs/DESIGN.md)
- [План реализации](docs/PLAN.md)
