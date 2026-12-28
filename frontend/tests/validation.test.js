import {
  REQUIRED,
  latestBirthDate,
  validateClinic,
  validateDecision,
  validateLogin,
  validateRegistration,
} from '../src/utils/validation';

const form = {
  fullName: 'سارة أحمد',
  phone: '0591234567',
  dateOfBirth: '2000-01-15',
  password: 'Patient2026',
  confirmPassword: 'Patient2026',
};

test('a complete registration form has no errors', () => {
  expect(validateRegistration(form)).toEqual({});
});

test.each([
  ['fullName', { fullName: ' ' }],
  ['phone', { phone: '0791234567' }],
  ['dateOfBirth', { dateOfBirth: '2999-01-01' }],
  ['password', { password: '12345678', confirmPassword: '12345678' }],
  ['confirmPassword', { confirmPassword: 'Patient2027' }],
])('a wrong %s is reported next to its field only', (field, change) => {
  expect(Object.keys(validateRegistration({ ...form, ...change }))).toEqual([field]);
});

test('every empty registration field asks to be filled in', () => {
  const empty = { fullName: ' ', phone: '', dateOfBirth: '', password: '', confirmPassword: '' };
  expect(validateRegistration(empty)).toEqual({
    fullName: REQUIRED,
    phone: REQUIRED,
    dateOfBirth: REQUIRED,
    password: REQUIRED,
    confirmPassword: REQUIRED,
  });
});

test('a patient must be at least 16 years old', () => {
  expect(latestBirthDate('2026-12-28')).toBe('2010-12-28');
  const born = (dateOfBirth) => validateRegistration({ ...form, dateOfBirth });
  expect(born('2022-01-01').dateOfBirth).toContain('16');
  expect(born(latestBirthDate())).toEqual({});
});

test('login needs a mobile number and a password', () => {
  expect(Object.keys(validateLogin({ phone: '', password: '' }))).toEqual(['phone', 'password']);
});

test('confirming needs a time and rejecting needs a reason (BR-09)', () => {
  const decision = { decision: 'confirm', appointmentTime: '', reason: '' };
  expect(validateDecision(decision)).toEqual({ appointmentTime: REQUIRED });
  expect(validateDecision({ ...decision, appointmentTime: '09:30' })).toEqual({});
  expect(validateDecision({ ...decision, decision: 'reject', reason: '  ' })).toEqual({
    reason: REQUIRED,
  });
});

test('a clinic needs at least one day, and every day must start before it ends', () => {
  const clinic = { name: 'عيادة القلب', location: 'الطابق الأول', workingHours: [] };
  const day = { dayOfWeek: 0, startTime: '14:00', endTime: '08:00' };
  expect(validateClinic(clinic)).toHaveProperty('workingHours');
  expect(validateClinic({ ...clinic, workingHours: [day] })).toHaveProperty('workingHours');
  expect(
    validateClinic({ ...clinic, workingHours: [{ ...day, endTime: '' }] }).workingHours,
  ).toContain('عبّئ');
  expect(validateClinic({ ...clinic, workingHours: [{ ...day, endTime: '15:00' }] })).toEqual({});
});
