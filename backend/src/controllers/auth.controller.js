// Controllers only translate between HTTP and the services: read the request, call one
// service method, choose the status code. Errors go to middleware/errorHandler.js.
const { matchedData } = require('express-validator');

class AuthController {
  constructor({ registrationService, authService }) {
    this.registrationService = registrationService;
    this.authService = authService;
  }

  // POST /auth/register
  register = async (req, res) => {
    const session = await this.registrationService.register(matchedData(req));
    res.status(201).json(session);
  };

  // POST /auth/login
  login = async (req, res) => {
    res.json(await this.authService.login(matchedData(req)));
  };

  // GET /auth/me
  me = async (req, res) => {
    res.json({ user: await this.authService.getProfile(req.user.userId) });
  };
}

module.exports = AuthController;
