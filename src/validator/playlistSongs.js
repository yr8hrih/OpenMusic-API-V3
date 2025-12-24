const Joi = require('joi');
const ClientError = require('../exception/ClientError');

const addSongSchema = Joi.object({
  songId: Joi.string().required(),
});

module.exports = {
  validateAddSongPayload(payload) {
    const { error } = addSongSchema.validate(payload);
    if (error) {
      throw new ClientError(error.details[0].message);
    }
  },
};