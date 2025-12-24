const InvariantError = require('../exception/InvariantError');

const ExportsValidator = {
  validateExportPayload: (payload) => {
    // Pastikan field email ada dan valid
    if (!payload.targetEmail || !/^[^@]+@[^@]+\.[^@]+$/.test(payload.targetEmail)) {
      throw new InvariantError('Email tujuan ekspor playlist harus valid!');
    }
  },
};

module.exports = ExportsValidator;