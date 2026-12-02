# FairSplit — Submission (presetslrdev)

- **Кандидат:** Денис Есис (`@presetslrdev`)
- **Формат выполнения:** Индивидуальная реализация (согласовано в рамках учебного проекта)

## О проекте

**FairSplit** — клиентское SPA-приложение на чистом TypeScript для учёта совместных расходов в группах/поездках и расчёта минимального числа переводов для погашения долгов.

### Личный вклад
- Спроектировал слоистую архитектуру (`domain`, `storage`, `store`, `router`, `ui`) — [docs/DESIGN.md](../docs/DESIGN.md).
- Реализовал целочисленную арифметику в копейках/центах (`src/domain/money.ts`) и три режима деления счёта: `equal`, `exact`, `shares` (`src/domain/split.ts`).
- Реализовал расчёт нетто-балансов и алгоритм минимизации долгов `simplifyDebts` (`src/domain/settlement.ts`).
- Настроил версионированное хранение в `localStorage` и валидацию импорта/экспорта JSON (`src/storage/schema.ts`).
- Реализовал типизированный Pub/Sub Store, hash-роутер, XSS-безопасный DOM-слой и покрыл доменную логику тестами на Vitest.

## Ссылки

- **Деплой:** https://presetslrdev.github.io/fairsplit/
- **Репозиторий:** https://github.com/presetslrdev/fairsplit
- **План / трекер задач:** https://github.com/presetslrdev/fairsplit/blob/main/docs/PLAN.md
- **Запись интервью (кандидат):** <!-- TODO: вставить ссылку на видео (YouTube / Google Drive, доступ по ссылке) -->
