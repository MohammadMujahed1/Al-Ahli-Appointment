// Entry point on Vercel. An Express app is itself a (req, res) function, so Vercel can run
// the same application as a serverless function. vercel.json sends every /api request here.
module.exports = require('../backend/src/app');
