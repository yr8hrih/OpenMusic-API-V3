const { albumPayloadSchema } = require('./schemas');
const ClientError = require('../../exception/ClientError');

module.exports = {
  validateAlbumPayload(payload) {
    const { error } = albumPayloadSchema.validate(payload);
    if (error) {
      throw new ClientError(error.message);
    }
  },
};