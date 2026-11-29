const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { User, Token } = require('../models');

const ACCESS_TTL = process.env.ACCESS_TOKEN_TTL || '15m';
const REFRESH_DAYS = Number(process.env.REFRESH_TOKEN_DAYS) || 7;

function secret() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set in .env');
  return process.env.JWT_SECRET;
}

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

// The access token carries the user's role and profile ids so access checks need no extra queries
function signAccess(profile) {
  const p = profile.profile || {};
  return jwt.sign(
    {
      sub: profile.user_id,
      role: profile.role,
      patient_id: p.patient_id ?? null,
      doctor_id: p.doctor_id ?? null,
      staff_id: p.staff_id ?? null,
    },
    secret(),
    { expiresIn: ACCESS_TTL }
  );
}

function verifyAccess(token) {
  return jwt.verify(token, secret());
}

// Issues an access token + a new refresh token (only its hash is stored)
async function issueTokens(userId) {
  const profile = await User.getProfile(userId);
  const refreshToken = crypto.randomBytes(48).toString('hex');
  const expiresAt = new Date(Date.now() + REFRESH_DAYS * 24 * 60 * 60 * 1000);
  await Token.create(userId, sha256(refreshToken), expiresAt);
  return { accessToken: signAccess(profile), refreshToken, user: profile };
}

module.exports = { sha256, verifyAccess, issueTokens };
