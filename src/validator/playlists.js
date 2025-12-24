const Joi = require('joi');
const ClientError = require('../exception/ClientError');

const createPlaylistSchema = Joi.object({
  name: Joi.string().required(),
});

module.exports = {
  validateCreatePlaylistPayload(payload) {
    const { error } = createPlaylistSchema.validate(payload);
    if (error) {
      throw new ClientError(error.details[0].message);
    }
  },
};