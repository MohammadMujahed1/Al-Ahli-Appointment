const Database = require('../../src/config/database');

describe('Database (Singleton)', () => {
  test('getInstance() always returns the same connection', () => {
    expect(Database.getInstance()).toBe(Database.getInstance());
  });

  test('new Database() is not allowed', () => {
    expect(() => new Database()).toThrow('Database.getInstance()');
  });
});
