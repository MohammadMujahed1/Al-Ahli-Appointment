// TC-01, TC-02: registration and login against a real MySQL database
const { resetDatabase, closeDatabase } = require('../helpers/testDatabase');
const { api, bearer, login, PATIENT, RECEPTIONIST } = require('../helpers/api');
const { todayInHebron, addDays, yearsBefore } = require('../../src/utils/dates');

const form = {
  fullName: 'Sara Ahmad',
  phone: '0591234567',
  dateOfBirth: '2000-01-15',
  password: 'Patient2026',
};

beforeAll(resetDatabase);
afterAll(closeDatabase);

describe('POST /auth/register (TC-01)', () => {
  test('201 with a token that works at once', async () => {
    const res = await api.post('/api/v1/auth/register').send(form);
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ fullName: 'Sara Ahmad', role: 'PATIENT' });
    expect(res.body.user).not.toHaveProperty('passwordHash');

    const me = await api.get('/api/v1/auth/me').set(bearer(res.body.token));
    expect(me.status).toBe(200);
    expect(me.body.user.phone).toBe(form.phone);
  });

  test('409 when the mobile number already has an account (BR-02)', async () => {
    const res = await api.post('/api/v1/auth/register').send(form);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('PHONE_TAKEN');
  });

  test('400 names every wrong field', async () => {
    const res = await api
      .post('/api/v1/auth/register')
      .send({ fullName: 'S', phone: '123', dateOfBirth: '2999-01-01', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.map((d) => d.field).sort()).toEqual([
      'dateOfBirth',
      'fullName',
      'password',
      'phone',
    ]);
  });

  test('a patient must be 16: accepted on the birthday, refused one day before it', async () => {
    const birthday = yearsBefore(todayInHebron(), 16);
    const registerBorn = (dateOfBirth, phone) =>
      api.post('/api/v1/auth/register').send({ ...form, dateOfBirth, phone });

    for (const tooYoung of ['2022-01-01', addDays(birthday, 1)]) {
      const res = await registerBorn(tooYoung, '0594444444');
      expect(res.status).toBe(400);
      expect(res.body.error.details.map((d) => d.field)).toEqual(['dateOfBirth']);
    }
    expect((await registerBorn(birthday, '0594444444')).status).toBe(201);
  });

  test('nobody can register as a receptionist (BR-03)', async () => {
    const res = await api
      .post('/api/v1/auth/register')
      .send({ ...form, phone: '0591111111', role: 'RECEPTIONIST' });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('PATIENT');
  });
});

describe('POST /auth/login (TC-02)', () => {
  test('200 with a JWT for the patient and for the receptionist', async () => {
    for (const [account, role] of [
      [PATIENT, 'PATIENT'],
      [RECEPTIONIST, 'RECEPTIONIST'],
    ]) {
      const res = await api.post('/api/v1/auth/login').send(account);
      expect(res.status).toBe(200);
      expect(res.body.token.split('.')).toHaveLength(3);
      expect(res.body.user.role).toBe(role);
    }
  });

  test('a token with a changed payload answers 401 (NFR-04)', async () => {
    const [header, , signature] = (await login(PATIENT)).split('.');
    const forged = Buffer.from(JSON.stringify({ sub: '1', role: 'RECEPTIONIST' })).toString(
      'base64url',
    );
    const res = await api
      .get('/api/v1/admin/appointments')
      .set(bearer(`${header}.${forged}.${signature}`));
    expect(res.status).toBe(401);
  });

  test('401 for a wrong password, then 429 after five failures (NFR-06)', async () => {
    const wrong = { phone: form.phone, password: 'Wrong2026' };
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      expect((await api.post('/api/v1/auth/login').send(wrong)).status).toBe(401);
    }
    const res = await api.post('/api/v1/auth/login').send(form);
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('ACCOUNT_LOCKED');
  });
});
