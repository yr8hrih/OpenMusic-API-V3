const Joi = require('joi');

const paramsSchema = Joi.object({
  id: Joi.string().required(),
});

module.exports = { paramsSchema };