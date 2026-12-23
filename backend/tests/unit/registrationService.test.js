const bcrypt = require('bcryptjs');
const RegistrationService = require('../../src/services/RegistrationService');
const isStrongPassword = require('../../src/utils/passwordPolicy');

const form = {
  fullName: 'Sara Ahmad',
  phone: '0591234567',
  dateOfBirth: '2000-01-15',
  password: 'Patient2026',
};

function createService(existingUsers = []) {
  const users = [...existingUsers];
  const userRepository = {
    findByPhone: async (phone) => users.find((u) => u.phone === phone) ?? null,
    create: async (data) => {
      const user = { ...data, userId: users.length + 1, role: 'PATIENT' };
      users.push(user);
      return user;
    },
  };
  const service = new RegistrationService({
    userRepository,
    tokenService: { issue: (user) => `token-of-${user.userId}` },
  });
  return { service, users };
}

describe('RegistrationService (US-01)', () => {
  test('creates a patient, logs them in and stores only a bcrypt hash (NFR-03)', async () => {
    const { service, users } = createService();

    const result = await service.register(form);

    expect(result).toEqual({
      token: 'token-of-1',
      user: { userId: 1, fullName: 'Sara Ahmad', phone: '0591234567', role: 'PATIENT' },
    });
    expect(users[0]).not.toHaveProperty('password');
    expect(await bcrypt.compare(form.password, users[0].passwordHash)).toBe(true);
  });

  test('refuses a mobile number that already has an account (BR-02)', async () => {
    const { service, users } = createService([{ phone: form.phone }]);
    await expect(service.register(form)).rejects.toMatchObject({
      status: 409,
      code: 'PHONE_TAKEN',
    });
    expect(users).toHaveLength(1);
  });
});

describe('password policy', () => {
  test.each([
    ['Patient2026', true],
    ['كلمةسر2026', true],
    ['Short1', false],
    ['onlyletters', false],
    ['1234567890', false],
    [`a1${'x'.repeat(71)}`, false],
    [undefined, false],
  ])('%s -> %s', (password, expected) => {
    expect(isStrongPassword(password)).toBe(expected);
  });
});
