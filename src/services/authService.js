const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/userRepository');
const config = require('../config');

async function login(username, password) {
  const user = await userRepository.findByUsername(username);
  if (!user) {
    return null;
  }
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return null;
  }
  const token = jwt.sign(
    { userId: user.id, username: user.username },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
  return { token, user: { id: user.id, username: user.username } };
}

module.exports = {
  login,
};
