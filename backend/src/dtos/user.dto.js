// DTO (Data Transfer Object): only the fields a client may see.
// The password hash and the lock fields never leave the server.
module.exports = function toUserDto(user) {
  return { userId: user.userId, fullName: user.fullName, phone: user.phone, role: user.role };
};
