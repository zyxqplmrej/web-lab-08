import { beforeEach, describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';

let app;

beforeEach(() => { app = createApp(); });

describe('Recipes API', () => {
  it('starts empty', async () => {
    const res = await request(app).get('/api/recipes').expect(200);
    expect(res.body).toEqual([]);
  });

  it('creates and lists a recipe', async () => {
    const res = await request(app).post('/api/recipes')
      .send({ title: 'Борщ', minutes: 120 }).expect(201);
    expect(res.body).toEqual({ id: 1, title: 'Борщ', minutes: 120, cooked: false });
    const list = await request(app).get('/api/recipes').expect(200);
    expect(list.body).toEqual([res.body]);
  });

  it('trims the title before saving', async () => {
    const res = await request(app).post('/api/recipes')
      .send({ title: '  Борщ  ', minutes: 90 }).expect(201);
    expect(res.body.title).toBe('Борщ');
  });

  it('rejects invalid title', async () => {
    const res = await request(app).post('/api/recipes')
      .send({ title: 'ab', minutes: 30 }).expect(400);
    expect(res.body).toEqual({ error: 'invalid_title' });
    const list = await request(app).get('/api/recipes');
    expect(list.body).toEqual([]);
  });

  it.each([
    ['0', 0],
    ['241', 241],
    ['рядок "30"', '30'],
    ['null', null],
    ['відсутнє поле', undefined]
  ])('rejects invalid minutes: %s', async (_label, minutes) => {
    const res = await request(app).post('/api/recipes')
      .send({ title: 'Борщ', minutes }).expect(400);
    expect(res.body).toEqual({ error: 'invalid_minutes' });
    const list = await request(app).get('/api/recipes');
    expect(list.body).toEqual([]);
  });

  it('rejects malformed JSON with 400', async () => {
    const res = await request(app).post('/api/recipes')
      .set('Content-Type', 'application/json')
      .send('{"title": ').expect(400);
    expect(res.body).toEqual({ error: 'invalid_json' });
  });

  it('completes a recipe', async () => {
    await request(app).post('/api/recipes')
      .send({ title: 'Борщ', minutes: 120 }).expect(201);
    const res = await request(app).patch('/api/recipes/1')
      .send({ cooked: true }).expect(200);
    expect(res.body.cooked).toBe(true);
    const list = await request(app).get('/api/recipes');
    expect(list.body[0].cooked).toBe(true);
  });

  it('rejects cooked:false and keeps the state', async () => {
    await request(app).post('/api/recipes')
      .send({ title: 'Борщ', minutes: 120 }).expect(201);
    const res = await request(app).patch('/api/recipes/1')
      .send({ cooked: false }).expect(400);
    expect(res.body).toEqual({ error: 'invalid_cooked' });
    const list = await request(app).get('/api/recipes');
    expect(list.body[0].cooked).toBe(false);
  });

  it('returns 404 for missing recipe', async () => {
    const res = await request(app).patch('/api/recipes/999')
      .send({ cooked: true }).expect(404);
    expect(res.body).toEqual({ error: 'not_found' });
  });

  it('returns JSON 404 for unknown API path', async () => {
    const res = await request(app).get('/api/unknown').expect(404);
    expect(res.body).toEqual({ error: 'not_found' });
  });
});
