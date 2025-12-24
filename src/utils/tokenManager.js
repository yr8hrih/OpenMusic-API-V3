const Jwt = require('jsonwebtoken');

const generateAccessToken = (payload) => {
  const key = process.env.ACCESS_TOKEN_KEY;
  const age = process.env.ACCESS_TOKEN_AGE ? Number(process.env.ACCESS_TOKEN_AGE) : 3600;
  return Jwt.sign(payload, key, { expiresIn: age });
};

const generateRefreshToken = (payload) => {
  const key = process.env.REFRESH_TOKEN_KEY;
  // refresh token longer expiry can be set via env or omitted for long lived
  return Jwt.sign(payload, key);
};

const verifyRefreshToken = (token) => {
  const key = process.env.REFRESH_TOKEN_KEY;
  try {
    return Jwt.verify(token, key);
  } catch (err) {
    throw new Error('INVALID_REFRESH_TOKEN');
  }
};

module.exports = { generateAccessToken, generateRefreshToken, verifyRefreshToken };