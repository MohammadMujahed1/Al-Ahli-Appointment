// Gives every integration test file a clean MySQL database, built by the real migrations
// and seeders. Only the test database (ahli_appointments_test) is ever dropped.
const { execFileSync } = require('node:child_process');
const mysql = require('mysql2/promise');
const { db, isTest } = require('../../src/config/env');
const Database = require('../../src/config/database');

const CLI = require.resolve('sequelize-cli/lib/sequelize');
const runCli = (command) =>
  execFileSync(process.execPath, [CLI, command], { env: process.env, stdio: 'pipe' });

async function resetDatabase() {
  if (!isTest) throw new Error('Refusing to drop a database outside NODE_ENV=test');

  const { host, port, user, password, mysqlOptions } = db;
  const connection = await mysql.createConnection({ host, port, user, password, ...mysqlOptions });
  await connection.query('DROP DATABASE IF EXISTS ??', [db.name]);
  await connection.query('CREATE DATABASE ?? CHARACTER SET utf8mb4', [db.name]);
  await connection.end();

  runCli('db:migrate');
  runCli('db:seed:all');
}

const closeDatabase = () => Database.getInstance().close();

module.exports = { resetDatabase, closeDatabase };
