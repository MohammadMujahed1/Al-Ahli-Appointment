const express = require('express');
const request = require('supertest');
const { body } = require('express-validator');
const errorHandler = require('../../src/middleware/errorHandler');
const rateLimiter = require('../../src/middleware/rateLimiter');
const validate = require('../../src/middleware/validate');

/** A tiny app with one route, so each middleware is tested alone. */
function appWith(...handlers) {
  const app = express();
  app.use(express.json());
  app.post('/', ...handlers, (req, res) => res.json({ ok: true }));
  app.use(errorHandler);
  return app;
}

describe('validate', () => {
  const app = appWith(
    validate(body('name').notEmpty().withMessage('Name is required').isLength({ min: 3 })),
  );

  test('lets valid input pass', async () => {
    expect((await request(app).post('/').send({ name: 'Sara' })).status).toBe(200);
  });

  test('answers 400 with one message per field', async () => {
    const res = await request(app).post('/').send({ name: '' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatchObject({
      code: 'VALIDATION_ERROR',
      details: [{ field: 'name', message: 'Name is required' }],
    });
  });
});

describe('errorHandler', () => {
  test('hides the details of an unexpected error from the client', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    const app = appWith(() => {
      throw new Error('password of the database is wrong');
    });
    const res = await request(app).post('/');
    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: { code: 'INTERNAL_ERROR', message: 'Unexpected server error' },
    });
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  test('turns a UNIQUE constraint error into 409', async () => {
    const app = appWith(() => {
      throw Object.assign(new Error('Duplicate entry'), { name: 'SequelizeUniqueConstraintError' });
    });
    const res = await request(app).post('/');
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ALREADY_EXISTS');
  });
});

describe('rateLimiter', () => {
  test('answers 429 after the limit', async () => {
    const app = appWith(rateLimiter({ limit: 2 }));
    await request(app).post('/');
    await request(app).post('/');
    const res = await request(app).post('/');
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('TOO_MANY_REQUESTS');
  });
});
