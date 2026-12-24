// Password rule for new accounts: 8 to 72 characters with at least one letter and one digit.
// bcrypt ignores everything after 72 bytes, so longer passwords are refused.
module.exports = function isStrongPassword(password) {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    Buffer.byteLength(password) <= 72 &&
    /\p{L}/u.test(password) &&
    /\d/.test(password)
  );
};
