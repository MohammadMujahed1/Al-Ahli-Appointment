// DESIGN PATTERN: Singleton (creational)
//
// Problem:  every "new Sequelize()" opens its own connection pool. If each repository
//           created one, a few requests would use up all MySQL connections.
// Solution: Database.getInstance() creates the pool once and always returns the same object.
const mysql2 = require('mysql2');
const { Sequelize } = require('sequelize');
const { db } = require('./env');

class Database {
  static #instance = null;

  constructor() {
    throw new Error('Use Database.getInstance() instead of new Database()');
  }

  static getInstance() {
    if (Database.#instance === null) {
      Database.#instance = new Sequelize(db.name, db.user, db.password, {
        host: db.host,
        port: db.port,
        dialect: 'mysql',
        dialectModule: mysql2,
        dialectOptions: db.mysqlOptions,
        timezone: '+00:00', // DATETIME columns are stored in UTC
        pool: { max: db.poolSize, min: 0, idle: 10_000, acquire: 15_000 },
        logging: false,
      });
    }
    return Database.#instance;
  }
}

module.exports = Database;
