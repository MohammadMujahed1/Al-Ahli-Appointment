// Checks the application skeleton. These tests need no database.
const request = require('supertest');
const app = require('../../src/app');

describe('API skeleton', () => {
  test('GET /api/v1/health answers ok', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('an unknown endpoint answers 404 in the standard error format', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  test('malformed JSON answers 400 INVALID_JSON', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"phone":');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  test('protected endpoints answer 401 without a token', async () => {
    for (const path of ['/appointments/mine', '/admin/appointments', '/admin/clinics']) {
      const res = await request(app).get(`/api/v1${path}`);
      expect(res.status).toBe(401);
    }
  });

  test('the API documentation is served', async () => {
    const spec = await request(app).get('/api/docs/openapi.json');
    expect(spec.status).toBe(200);
    expect(spec.body.openapi).toMatch(/^3\./);
    expect((await request(app).get('/api/docs/')).text).toContain('swagger-ui');
  });
});
