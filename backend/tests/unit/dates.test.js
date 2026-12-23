const { todayInHebron, addDays, dayOfWeek } = require('../../src/utils/dates');

describe('dates', () => {
  test('todayInHebron uses the local date, not the UTC date', () => {
    // 23:30 UTC on 23 December is already 01:30 on 24 December in Hebron.
    expect(todayInHebron(new Date('2026-12-23T23:30:00Z'))).toBe('2026-12-24');
  });

  test('addDays crosses the end of a month and of a year', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });

  test('dayOfWeek starts at 0 for Sunday', () => {
    expect(dayOfWeek('2026-12-27')).toBe(0);
    expect(dayOfWeek('2026-12-26')).toBe(6);
  });
});
