// Reads every setting from environment variables (backend/.env in development).
// No other file reads process.env, so all configuration is visible in one place.
require('dotenv').config({ quiet: true });

const isTest = process.env.NODE_ENV === 'test';

// A cloud database is reached over the internet, so the connection must be encrypted (TLS).
// A local MySQL has no certificate: there we accept its public key, which MySQL 8 needs to
// receive the password safely.
const mysqlOptions =
  process.env.DB_SSL === 'true'
    ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } }
    : { allowPublicKeyRetrieval: true };
const jwtSecret = process.env.JWT_SECRET || (isTest ? 'test-only-secret' : undefined);

if (!jwtSecret) {
  throw new Error('JWT_SECRET is not set. Copy backend/.env.example to backend/.env first.');
}

module.exports = {
  isTest,
  port: Number(process.env.PORT) || 5000,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  // 300 is generous on purpose: people in one building often share a single public IP.
  rateLimitPerMinute: Number(process.env.RATE_LIMIT_PER_MINUTE) || 300,
  // Behind one proxy (Nginx in Docker, or Vercel) the client IP is in X-Forwarded-For.
  behindProxy: process.env.TRUST_PROXY === 'true' || Boolean(process.env.VERCEL),
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    // Tests always use their own database, so they never touch development data.
    name: isTest
      ? process.env.DB_NAME_TEST || 'ahli_appointments_test'
      : process.env.DB_NAME || 'ahli_appointments',
    mysqlOptions,
    poolSize: Number(process.env.DB_POOL_SIZE) || 10,
  },
  jwt: {
    secret: jwtSecret,
    expiresIn: process.env.JWT_EXPIRES_IN || '8h', // NFR-04
  },
};
