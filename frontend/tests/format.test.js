import { addDays, dayOfWeek, formatDate, formatTime, todayInHebron } from '../src/utils/format';

test('formatDate writes the Arabic day and month with Latin digits', () => {
  expect(formatDate('2026-12-27')).toContain('الأحد');
  expect(formatDate('2026-12-27')).toContain('كانون الأول');
  expect(formatDate('2026-12-27')).toContain('27');
});

test.each([
  ['00:05', '12:05 صباحاً'],
  ['08:00', '8:00 صباحاً'],
  ['12:00', '12:00 مساءً'],
  ['14:30', '2:30 مساءً'],
])('formatTime(%s) is %s', (time, expected) => {
  expect(formatTime(time)).toBe(expected);
});

test('todayInHebron does not depend on the time zone of the device', () => {
  expect(todayInHebron(new Date('2026-12-23T23:30:00Z'))).toBe('2026-12-24');
});

test('addDays and dayOfWeek work across the end of a year', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(dayOfWeek('2027-01-01')).toBe(5); // Friday
});
