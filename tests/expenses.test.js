const request = require('supertest');
const createApp = require('../src/app');
const ExpenseStore = require('../src/models/expenseStore');


let app;
let store;

beforeEach(() => {
  store = new ExpenseStore();
  app = createApp(store);
});

const sampleExpense = {
  title: 'Groceries',
  amount: 45.5,
  category: 'Food',
  date: '2026-07-01',
};

describe('POST /api/expenses', () => {
  test('creates an expense and returns 201 with the stored record', async () => {
    const res = await request(app).post('/api/expenses').send(sampleExpense);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(sampleExpense);
    expect(res.body.id).toEqual(expect.any(String));
  });

  test('rejects a payload missing required fields', async () => {
    const res = await request(app).post('/api/expenses').send({ title: 'Missing stuff' });

    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test('rejects a non-positive amount', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({ ...sampleExpense, amount: -10 });

    expect(res.status).toBe(400);
    expect(res.body.errors.some((e) => e.includes('amount'))).toBe(true);
  });

  test('rejects an invalid date', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({ ...sampleExpense, date: 'not-a-date' });

    expect(res.status).toBe(400);
    expect(res.body.errors.some((e) => e.includes('date'))).toBe(true);
  });
});

describe('GET /api/expenses', () => {
  test('returns an empty list when there are no expenses', async () => {
    const res = await request(app).get('/api/expenses');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('returns all expenses that have been added', async () => {
    await request(app).post('/api/expenses').send(sampleExpense);
    await request(app)
      .post('/api/expenses')
      .send({ title: 'Bus ticket', amount: 3, category: 'Transport', date: '2026-07-02' });

    const res = await request(app).get('/api/expenses');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  test('filters expenses by category (case-insensitive)', async () => {
    await request(app).post('/api/expenses').send(sampleExpense);
    await request(app)
      .post('/api/expenses')
      .send({ title: 'Bus ticket', amount: 3, category: 'Transport', date: '2026-07-02' });

    const res = await request(app).get('/api/expenses').query({ category: 'food' });
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Groceries');
  });
});

describe('GET /api/expenses/:id', () => {
  test('returns a single expense by id', async () => {
    const created = await request(app).post('/api/expenses').send(sampleExpense);
    const res = await request(app).get(`/api/expenses/${created.body.id}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(created.body.id);
  });

  test('returns 404 for an unknown id', async () => {
    const res = await request(app).get('/api/expenses/does-not-exist');
    expect(res.status).toBe(404);
  });
});

describe('GET /api/expenses/total', () => {
  test('returns 0 when there are no expenses', async () => {
    const res = await request(app).get('/api/expenses/total');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(0);
  });

  test('returns the overall total across all categories', async () => {
    await request(app).post('/api/expenses').send(sampleExpense); // 45.5
    await request(app)
      .post('/api/expenses')
      .send({ title: 'Bus ticket', amount: 3, category: 'Transport', date: '2026-07-02' });

    const res = await request(app).get('/api/expenses/total');
    expect(res.status).toBe(200);
    expect(res.body.total).toBeCloseTo(48.5);
  });

  test('returns the total scoped to a single category', async () => {
    await request(app).post('/api/expenses').send(sampleExpense); // Food: 45.5
    await request(app)
      .post('/api/expenses')
      .send({ title: 'Coffee', amount: 4.5, category: 'Food', date: '2026-07-03' });
    await request(app)
      .post('/api/expenses')
      .send({ title: 'Bus ticket', amount: 3, category: 'Transport', date: '2026-07-02' });

    const res = await request(app).get('/api/expenses/total').query({ category: 'Food' });
    expect(res.status).toBe(200);
    expect(res.body.total).toBeCloseTo(50);
  });
});

describe('GET /api/expenses/total/by-category', () => {
  test('returns a breakdown of totals per category', async () => {
    await request(app).post('/api/expenses').send(sampleExpense); // Food: 45.5
    await request(app)
      .post('/api/expenses')
      .send({ title: 'Bus ticket', amount: 3, category: 'Transport', date: '2026-07-02' });

    const res = await request(app).get('/api/expenses/total/by-category');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ Food: 45.5, Transport: 3 });
  });
});

describe('DELETE /api/expenses/:id', () => {
  test('deletes an existing expense and returns it', async () => {
    const created = await request(app).post('/api/expenses').send(sampleExpense);

    const del = await request(app).delete(`/api/expenses/${created.body.id}`);
    expect(del.status).toBe(200);
    expect(del.body.id).toBe(created.body.id);

    const list = await request(app).get('/api/expenses');
    expect(list.body).toHaveLength(0);
  });

  test('returns 404 when deleting an id that does not exist', async () => {
    const res = await request(app).delete('/api/expenses/does-not-exist');
    expect(res.status).toBe(404);
  });
});

describe('GET /health', () => {
  test('returns ok status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
