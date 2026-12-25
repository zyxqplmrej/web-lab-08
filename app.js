import express from 'express';
import { fileURLToPath } from 'node:url';
import { normalizeTitle, normalizeMinutes } from './validation.js';

const publicDir = fileURLToPath(new URL('./public', import.meta.url));

// Фабрика створює новий застосунок із порожнім сховищем,
// тому кожен інтеграційний тест працює з незалежним станом.
export function createApp() {
  const app = express();
  const recipes = [];
  let nextId = 1;

  app.use(express.json());
  app.use(express.static(publicDir));

  app.get('/api/recipes', (req, res) => res.json(recipes));

  app.post('/api/recipes', (req, res) => {
    const title = normalizeTitle(req.body?.title);
    if (!title) return res.status(400).json({ error: 'invalid_title' });
    const minutes = normalizeMinutes(req.body?.minutes);
    if (minutes === null) {
      return res.status(400).json({ error: 'invalid_minutes' });
    }
    const recipe = { id: nextId++, title, minutes, cooked: false };
    recipes.push(recipe);
    res.status(201).json(recipe);
  });

  app.patch('/api/recipes/:id', (req, res) => {
    const recipe = recipes.find(r => String(r.id) === req.params.id);
    if (!recipe) return res.status(404).json({ error: 'not_found' });
    if (req.body?.cooked !== true) {
      return res.status(400).json({ error: 'invalid_cooked' });
    }
    recipe.cooked = true;
    res.json(recipe);
  });

  // Невідомі адреси API повертають JSON, а не HTML-сторінку.
  app.use('/api', (req, res) => res.status(404).json({ error: 'not_found' }));

  // Помилки розбору тіла запиту (наприклад, некоректний JSON) -> 400 JSON.
  app.use((err, req, res, next) => {
    const status = err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status === 500) console.error(err);
    const error = err.type === 'entity.parse.failed' ? 'invalid_json'
      : status === 500 ? 'server_error' : 'bad_request';
    res.status(status).json({ error });
  });

  return app;
}
