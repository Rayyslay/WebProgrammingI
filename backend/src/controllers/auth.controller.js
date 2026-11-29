const bcrypt = require('bcryptjs');
const { User, Patient, Token } = require('../models');
const { sha256, issueTokens } = require('../utils/tokens');
const { required } = require('../utils/access');
const httpError = require('../utils/httpError');

const ROUNDS = Number(process.env.BCRYPT_ROUNDS) || 10;

function checkPassword(password) {
  if (String(password).length < 8) throw httpError(400, 'Password must be at least 8 characters');
}

// POST /auth/register (public): patient account + patient profile
async function register(req, res) {
  const { email, password, ...profile } = req.body;
  required(req.body, ['email', 'password', 'first_name', 'last_name']);
  checkPassword(password);
  const passwordHash = await bcrypt.hash(password, ROUNDS);
  const { user } = await Patient.registerWithAccount({ email, passwordHash, ...profile });
  res.status(201).json(await issueTokens(user.user_id));
}

// POST /auth/login (public)
async function login(req, res) {
  required(req.body, ['email', 'password']);
  const user = await User.findByEmailWithPassword(req.body.email);
  const ok = user && (await bcrypt.compare(String(req.body.password), user.password_hash));
  if (!ok) throw httpError(401, 'Wrong email or password');
  await User.updateLastLogin(user.user_id);
  res.json(await issueTokens(user.user_id));
}

// POST /auth/refresh (refresh token holder): rotates the refresh token
async function refresh(req, res) {
  required(req.body, ['refreshToken']);
  const hash = sha256(req.body.refreshToken);
  const token = await Token.findValid(hash);
  if (!token) throw httpError(401, 'Refresh token is invalid, expired or revoked');
  await Token.revoke(hash);
  res.json(await issueTokens(token.user_id));
}

// POST /auth/logout (signed-in): revokes the given refresh token
async function logout(req, res) {
  if (req.body.refreshToken) await Token.revoke(sha256(req.body.refreshToken));
  res.status(204).end();
}

module.exports = { register, login, refresh, logout, checkPassword, ROUNDS };
