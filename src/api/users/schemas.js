const Joi = require('joi');

const userPayloadSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(50).required(),
  password: Joi.string().min(6).required(),
  fullname: Joi.string().min(1).required(),
});

module.exports = { userPayloadSchema };