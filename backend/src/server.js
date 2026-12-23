// Starts the API as a normal server (local development and Docker).
// On Vercel the file api/index.js is used instead.
const app = require('./app');
const { port } = require('./config/env');

app.listen(port, () => {
  console.log(`Al-Ahli appointment API: http://localhost:${port}/api/v1 (docs: /api/docs)`);
});
