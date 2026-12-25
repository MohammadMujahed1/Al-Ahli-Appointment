// The objects are created here and passed in through constructors (Dependency Inversion):
// the services never write "new UserRepository()" themselves.
const { Router } = require('express');
const AuthController = require('../controllers/auth.controller');
const AuthService = require('../services/AuthService');
const RegistrationService = require('../services/RegistrationService');
const TokenService = require('../services/TokenService');
const UserRepository = require('../repositories/UserRepository');
const authenticate = require('../middleware/authenticate');
const validators = require('../validators/auth.validators');

const userRepository = new UserRepository();
const tokenService = new TokenService();
const controller = new AuthController({
  registrationService: new RegistrationService({ userRepository, tokenService }),
  authService: new AuthService({ userRepository, tokenService }),
});

const router = Router();

router.post('/register', validators.register, controller.register);
router.post('/login', validators.login, controller.login);
router.get('/me', authenticate, controller.me);

module.exports = router;
