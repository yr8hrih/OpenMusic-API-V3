const Joi = require('joi');
const ClientError = require('../exception/ClientError');

const albumSchema = Joi.object({
  name: Joi.string().required(),
  year: Joi.number().integer().required(),
});

module.exports = {
  validateAlbumPayload(payload) {
    const { error } = albumSchema.validate(payload);
    if (error) throw new ClientError(error.message);
  },
};