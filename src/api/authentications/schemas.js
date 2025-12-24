const Joi = require('joi');

/**
 * Schema for POST /authentications (login)
 * - username: required string
 * - password: required string
 */
const authPayloadSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required(),
});

/**
 * Schema for PUT/DELETE /authentications (refresh token / revoke)
 * - refreshToken: required string
 */
const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

module.exports = {
  authPayloadSchema,
  refreshTokenSchema,
};