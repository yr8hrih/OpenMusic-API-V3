const Joi = require('joi');
const ClientError = require('../exception/ClientError');

const authSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required(),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

module.exports = {
  validateAuthPayload(payload) {
    const { error } = authSchema.validate(payload);
    if (error) throw new ClientError(error.message);
  },

  validateRefreshTokenPayload(payload) {
    const { error } = refreshTokenSchema.validate(payload);
    if (error) throw new ClientError(error.message);
  },
};