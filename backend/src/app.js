// Express application. Every request passes through these steps from top to bottom.
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config/env');
const apiRoutes = require('./routes');
const docsRoutes = require('./routes/docs.routes');
const rateLimiter = require('./middleware/rateLimiter');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

if (config.behindProxy) app.set('trust proxy', 1);

app.use(helmet()); //                                security headers
app.use(cors({ origin: config.corsOrigin })); //     only our website may call the API from a browser
app.use(express.json({ limit: '100kb' })); //        JSON body -> req.body
if (!config.isTest) app.use('/api', rateLimiter()); // too many requests from one IP -> 429

app.use('/api/docs', docsRoutes); //                 Swagger UI
app.use('/api/v1', apiRoutes); //                    the REST API

app.use(notFound);
app.use(errorHandler);

module.exports = app;
