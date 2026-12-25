// Демонстраційні перевірки для скріншотів звіту.
//   node demo.mjs cases            — таблиця граничних значень (сервер не потрібен)
//   node demo.mjs api [базова_URL] — сценарії API на запущеному сервері (npm start)
// Результат повертається через process.exitCode (а не process.exit()):
// у Windows з Node.js 25 виклик process.exit() під час закриття мережевих
// з'єднань може завершити процес з помилкою libuv.

import { normalizeTitle, normalizeMinutes } from './validation.js';

const mode = process.argv[2];

function demoCases() {
  const cases = [
    ['TC-01', 'Назва «ab» (2 символи)', 'Відхилено', () => normalizeTitle('ab')],
    ['TC-02', 'Назва «abc» (3 символи)', 'Прийнято', () => normalizeTitle('abc')],
    ['TC-03', 'Назва із 60 символів', 'Прийнято', () => normalizeTitle('a'.repeat(60))],
    ['TC-04', 'Назва із 61 символу', 'Відхилено', () => normalizeTitle('a'.repeat(61))],
    ['TC-05', 'Назва: лише пробіли', 'Відхилено', () => normalizeTitle('   ')],
    ['TC-06', 'Час 0 хв', 'Відхилено', () => normalizeMinutes(0)],
    ['TC-07', 'Час 1 хв', 'Прийнято', () => normalizeMinutes(1)],
    ['TC-08', 'Час 240 хв', 'Прийнято', () => normalizeMinutes(240)],
    ['TC-09', 'Час 241 хв', 'Відхилено', () => normalizeMinutes(241)],
    ['TC-10', 'Час NaN', 'Відхилено', () => normalizeMinutes(NaN)],
    ['TC-11', 'Час Infinity', 'Відхилено', () => normalizeMinutes(Infinity)],
    ['TC-12', 'Час 1.5 (не ціле)', 'Відхилено', () => normalizeMinutes(1.5)],
    ['TC-13', 'Час — рядок "30"', 'Відхилено', () => normalizeMinutes('30')],
    ['TC-14', 'Час null', 'Відхилено', () => normalizeMinutes(null)]
  ];
  console.log('ID     Вхідні дані                Очікування  Фактично    Статус');
  console.log('-'.repeat(68));
  let failed = 0;
  for (const [id, input, expected, run] of cases) {
    const actual = run() === null ? 'Відхилено' : 'Прийнято';
    const ok = actual === expected;
    if (!ok) failed++;
    console.log(`${id.padEnd(7)}${input.padEnd(27)}${expected.padEnd(12)}${actual.padEnd(12)}${ok ? '[OK]' : '[FAIL]'}`);
  }
  console.log('-'.repeat(68));
  console.log(failed === 0
    ? `Результат: усі ${cases.length} перевірок пройдено`
    : `Результат: помилок — ${failed}`);
  if (failed) process.exitCode = 1;
}

async function demoApi(base = 'http://127.0.0.1:3000') {
  let failed = 0;
  let total = 0;
  let id = null;

  async function step(title, method, path, body, expectedStatus) {
    total++;
    const options = { method };
    if (body !== undefined) {
      options.headers = { 'Content-Type': 'application/json' };
      options.body = JSON.stringify(body);
    }
    const response = await fetch(base + path, options);
    const data = await response.json();
    const ok = response.status === expectedStatus;
    if (!ok) failed++;
    const shown = JSON.stringify(data);
    console.log(`${ok ? '[OK]  ' : '[FAIL]'} ${title}`);
    console.log(`       ${method} ${path}${body !== undefined ? ' ' + JSON.stringify(body) : ''}`);
    console.log(`       -> ${response.status} (очікувалось ${expectedStatus}) ${shown.length > 90 ? shown.slice(0, 87) + '...' : shown}`);
    return data;
  }

  try {
    await step('Список рецептів', 'GET', '/api/recipes', undefined, 200);
    const created = await step('Створення коректного рецепта', 'POST', '/api/recipes',
      { title: 'Demo Борщ', minutes: 120 }, 201);
    id = created.id;
    await step('Занадто коротка назва', 'POST', '/api/recipes',
      { title: 'ab', minutes: 30 }, 400);
    await step('Час 0 хв', 'POST', '/api/recipes',
      { title: 'Demo Борщ', minutes: 0 }, 400);
    await step('Час 241 хв', 'POST', '/api/recipes',
      { title: 'Demo Борщ', minutes: 241 }, 400);
    await step('Час — рядок "30"', 'POST', '/api/recipes',
      { title: 'Demo Борщ', minutes: '30' }, 400);
    await step('Відзначити приготованим', 'PATCH', `/api/recipes/${id}`,
      { cooked: true }, 200);
    await step('cooked: false не приймається', 'PATCH', `/api/recipes/${id}`,
      { cooked: false }, 400);
    await step('Неіснуючий рецепт', 'PATCH', '/api/recipes/999',
      { cooked: true }, 404);
    await step('Список після змін', 'GET', '/api/recipes', undefined, 200);
  } catch (error) {
    console.log(`[FAIL] Сервер недоступний (${error.cause?.code ?? error.message}). Запустіть npm start в іншому вікні.`);
    process.exitCode = 1;
    return;
  }
  console.log('-'.repeat(68));
  console.log(failed === 0
    ? `Результат: усі ${total} сценаріїв пройдено`
    : `Результат: помилок — ${failed} з ${total}`);
  if (failed) process.exitCode = 1;
}

if (mode === 'cases') demoCases();
else if (mode === 'api') await demoApi(process.argv[3]);
else {
  console.log('Використання: node demo.mjs cases | node demo.mjs api [url]');
  process.exitCode = 1;
}
