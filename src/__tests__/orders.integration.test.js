const request = require('supertest');
const knexConfig = require('../../knexfile');
const knex = require('knex')(knexConfig);
const app = require('../app');

describe('Orders integration', () => {
  beforeAll(async () => {
    await knex.migrate.rollback(null, true);
    await knex.migrate.latest();
    await knex.seed.run();
  });

  afterAll(async () => {
    await knex.destroy();
  });

  it('creates an order and retrieves it', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' })
      .expect(200);

    const token = loginRes.body.token;

    const testOrderId = `test-${Date.now()}`;
    const payload = {
      orderId: testOrderId,
      value: 10000,
      creationDate: new Date().toISOString(),
      items: [{ productId: 2434, quantity: 1, price: 10000 }]
    };

    const createRes = await request(app)
      .post('/order')
      .set('Authorization', `Bearer ${token}`)
      .send(payload)
      .expect(201);

    const orderId = createRes.body.orderId;

    const getRes = await request(app)
      .get(`/order/${orderId}`)
      .expect(200);

    expect(getRes.body.orderId).toBe(orderId);
    expect(getRes.body.items.length).toBe(1);
  });

  it('lists orders via /order/list', async () => {
    const res = await request(app)
      .get('/order/list')
      .expect(200);
    
    expect(res.body.orders).toBeDefined();
    expect(Array.isArray(res.body.orders)).toBe(true);
  });

  it('health check returns 200 and status online', async () => {
    const res = await request(app)
      .get('/')
      .expect(200);

    expect(res.body.status).toBe('online');
    expect(res.body.database).toBe('OK');
  });
});
