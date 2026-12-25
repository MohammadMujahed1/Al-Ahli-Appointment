const bcrypt = require('bcryptjs');
const AuthService = require('../../src/services/AuthService');

const PASSWORD = 'Patient2026';
const passwordHash = bcrypt.hashSync(PASSWORD, 4); // few rounds keep the tests fast

function createService() {
  const user = {
    userId: 7,
    fullName: 'Test Patient',
    phone: '0599000001',
    role: 'PATIENT',
    passwordHash,
    failedLogins: 0,
    lockedUntil: null,
  };
  const clock = { now: new Date('2026-12-23T10:00:00Z') };
  const service = new AuthService({
    userRepository: {
      findByPhone: async (phone) => (phone === user.phone ? { ...user } : null),
      findById: async (id) => (id === user.userId ? { ...user } : null),
      saveLoginAttempt: async (_id, attempt) => Object.assign(user, attempt),
    },
    tokenService: { issue: () => 'signed-token' },
    now: () => clock.now,
  });
  const login = (password) => service.login({ phone: user.phone, password });
  return { service, user, clock, login };
}

describe('AuthService (US-02)', () => {
  test('correct data returns a token and the user without the password hash', async () => {
    const { login } = createService();
    await expect(login(PASSWORD)).resolves.toEqual({
      token: 'signed-token',
      user: { userId: 7, fullName: 'Test Patient', phone: '0599000001', role: 'PATIENT' },
    });
  });

  test('a wrong password and an unknown number give the same error', async () => {
    const { service, login } = createService();
    const wrongPassword = await login('Wrong2026').catch((e) => e);
    const unknownNumber = await service
      .login({ phone: '0590000009', password: PASSWORD })
      .catch((e) => e);
    expect(wrongPassword).toMatchObject({ status: 401, code: 'INVALID_CREDENTIALS' });
    expect(unknownNumber.message).toBe(wrongPassword.message);
  });

  test('5 failures lock the account for 15 minutes, even for the right password (NFR-06)', async () => {
    const { login, clock } = createService();
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      await expect(login('Wrong2026')).rejects.toMatchObject({ status: 401 });
    }

    clock.now = new Date('2026-12-23T10:14:00Z');
    await expect(login(PASSWORD)).rejects.toMatchObject({
      status: 429,
      code: 'ACCOUNT_LOCKED',
      details: { retryAfterMinutes: 1 },
    });

    clock.now = new Date('2026-12-23T10:15:00Z');
    await expect(login(PASSWORD)).resolves.toMatchObject({ token: 'signed-token' });
  });

  test('a successful login sets the failure counter back to zero', async () => {
    const { login, user } = createService();
    await login('Wrong2026').catch(() => {});
    expect(user.failedLogins).toBe(1);
    await login(PASSWORD);
    expect(user.failedLogins).toBe(0);
  });
});
