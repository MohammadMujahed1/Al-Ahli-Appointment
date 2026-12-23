// Connection used by sequelize-cli for migrations and seeders (npm run db:migrate / db:seed).
const mysql2 = require('mysql2');
const { db } = require('./env');

const settings = {
  username: db.user,
  password: db.password,
  database: db.name,
  host: db.host,
  port: db.port,
  dialect: 'mysql',
  dialectModule: mysql2,
  dialectOptions: db.mysqlOptions,
  timezone: '+00:00',
  logging: false,
  // Remember which seeders already ran, so db:seed can be repeated safely.
  seederStorage: 'sequelize',
};

module.exports = { development: settings, test: settings, production: settings };
