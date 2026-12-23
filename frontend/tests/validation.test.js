import { validateClinic, validateLogin, validateRegistration } from '../src/utils/validation';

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

test('login needs a mobile number and a password', () => {
  expect(Object.keys(validateLogin({ phone: '', password: '' }))).toEqual(['phone', 'password']);
});

test('a clinic needs at least one day, and every day must start before it ends', () => {
  const clinic = { name: 'عيادة القلب', location: 'الطابق الأول', workingHours: [] };
  const day = { dayOfWeek: 0, startTime: '14:00', endTime: '08:00' };
  expect(validateClinic(clinic)).toHaveProperty('workingHours');
  expect(validateClinic({ ...clinic, workingHours: [day] })).toHaveProperty('workingHours');
  expect(validateClinic({ ...clinic, workingHours: [{ ...day, endTime: '15:00' }] })).toEqual({});
});
