// Interactive API documentation: /api/docs (Swagger UI) and /api/docs/openapi.json
const { Router } = require('express');
const swaggerUi = require('swagger-ui-express');
const openapi = require('../docs/openapi.json');

const router = Router();

router.get('/openapi.json', (req, res) => res.json(openapi));
router.use('/', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'Al-Ahli API docs' }));

module.exports = router;
