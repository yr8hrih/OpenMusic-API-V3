// biasanya GET /playlists/{id}/activities tidak butuh payload,
// tapi siapkan file jika Anda punya payload khusus untuk aktivitas.
const Joi = require('joi');
const ClientError = require('../exception/ClientError');

const activitySchema = Joi.object({
  // contoh: tidak ada payload biasanya
});

module.exports = {
  validateActivityPayload(payload) {
    const { error } = activitySchema.validate(payload);
    if (error) throw new ClientError(error.message);
  },
};