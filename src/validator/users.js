const Joi = require('joi');
const ClientError = require('../exception/ClientError');

const userSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required(),
  fullname: Joi.string().required(),
});

module.exports = {
  validateUserPayload(payload) {
    const { error } = userSchema.validate(payload);
    if (error) throw new ClientError(error.message);
  },
};