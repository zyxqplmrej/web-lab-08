# web-lab-08 — тестування вебзастосунку «Менеджер рецептів»

Лабораторна робота 8, варіант 19 (предметна область «Рецепти», правило валідації
«Час 1–240 хв»). Навчальний застосунок на Express 5: рецепт має назву (3–60 символів
після trim), час приготування (ціле число 1–240 хв) і ознаку «приготовано».
Дані зберігаються в оперативній пам'яті й зникають після перезапуску сервера.

## Запуск

```powershell
npm install
npx playwright install chromium
npm start            # http://127.0.0.1:3000
```

## Тести

```powershell
npm test             # Vitest: модульні та інтеграційні тести (Supertest)
npm run test:e2e     # Playwright (спочатку зупиніть npm start, порт 3000 має бути вільним)
npx playwright show-report
npm run demo:cases   # таблиця граничних значень (сервер не потрібен)
npm run demo:api     # сценарії API (потрібен запущений npm start)
```

## API

| Метод і шлях | Успіх | Помилки |
|---|---|---|
| `GET /api/recipes` | 200, масив рецептів | — |
| `POST /api/recipes` `{title, minutes}` | 201, створений рецепт | 400 `invalid_title`, 400 `invalid_minutes`, 400 `invalid_json` |
| `PATCH /api/recipes/:id` `{cooked: true}` | 200, оновлений рецепт | 404 `not_found`, 400 `invalid_cooked` |

## Структура

```
app.js, server.js, validation.js
public/index.html, public/app.js, public/style.css
tests/validation.test.js, tests/api.test.js
e2e/recipes.spec.js
vitest.config.js, playwright.config.js
.github/workflows/tests.yml
demo.mjs
package.json, package-lock.json (створює npm install)
```
