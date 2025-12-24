const Joi = require('joi');
const ClientError = require('../exception/ClientError');

const collaborationSchema = Joi.object({
  playlistId: Joi.string().required(),
  userId: Joi.string().required(),
});

module.exports = {
  validateCollaborationPayload(payload) {
    const { error } = collaborationSchema.validate(payload);
    if (error) throw new ClientError(error.message);
  },
};