const TokenService = require('../../src/services/TokenService');
const authenticate = require('../../src/middleware/authenticate');
const requireRole = require('../../src/middleware/requireRole');

const patient = { userId: 7, role: 'PATIENT' };

/** Runs a middleware and returns the request and the error passed to next(). */
function run(middleware, req) {
  let error;
  middleware(req, {}, (err) => {
    error = err;
  });
  return { req, error };
}
const withHeader = (authorization) => run(authenticate, { headers: { authorization } });

describe('authenticate (NFR-04)', () => {
  test('a valid token sets req.user', () => {
    const { req, error } = withHeader(`Bearer ${new TokenService().issue(patient)}`);
    expect(error).toBeUndefined();
    expect(req.user).toEqual(patient);
  });

  test.each([
    ['no header', undefined],
    ['another scheme', 'Basic abc'],
    ['a random text', 'Bearer not-a-token'],
    ['another secret', `Bearer ${new TokenService({ secret: 'other' }).issue(patient)}`],
    ['an expired token', `Bearer ${new TokenService({ expiresIn: -1 }).issue(patient)}`],
  ])('%s answers 401', (_name, header) => {
    expect(withHeader(header).error).toMatchObject({ status: 401, code: 'UNAUTHENTICATED' });
  });
});

describe('requireRole (NFR-05)', () => {
  test('lets the right role pass and answers 403 for another role', () => {
    expect(run(requireRole('PATIENT'), { user: patient }).error).toBeUndefined();
    expect(run(requireRole('RECEPTIONIST'), { user: patient }).error).toMatchObject({
      status: 403,
    });
  });
});
