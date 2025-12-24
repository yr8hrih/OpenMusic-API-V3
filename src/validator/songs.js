const { postSongSchema } = require('../api/songs/schemas');
const ClientError = require('../exception/ClientError');

module.exports = {
  validateSongPayload(payload) {
    console.log('[DEBUG] SongsValidator called with:', JSON.stringify(payload));
    const { error } = postSongSchema.validate(payload);
    if (error) {
      console.log('[DEBUG] SongsValidator error:', error.details[0].message);
      throw new ClientError(error.details[0].message, 400);
    }
    console.log('[DEBUG] SongsValidator ok');
  },
};