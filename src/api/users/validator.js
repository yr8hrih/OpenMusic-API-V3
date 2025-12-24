const Joi = require('joi');
const ClientError = require('../../exception/ClientError');

// skema payload untuk endpoint POST /users
const userPayloadSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(50).required(),
  password: Joi.string().min(6).required(),
  fullname: Joi.string().min(1).required(),
});

module.exports = {
  validateUserPayload(payload) {
    const { error } = userPayloadSchema.validate(payload);
    if (error) {
      // gunakan pesan singular agar konsisten dengan format ClientError
      throw new ClientError(error.details[0].message);
    }
  },
};