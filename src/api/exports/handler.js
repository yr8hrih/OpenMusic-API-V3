const ProducerService = require('../../messageBroker/ProducerService');

class ExportsHandler {
  constructor(producerService, playlistService, validator) {
    this._producerService = producerService;
    this._playlistService = playlistService;
    this._validator = validator;

    this.postExportPlaylistHandler = this.postExportPlaylistHandler.bind(this);
  }

  async postExportPlaylistHandler(request, h) {
    this._validator.validateExportPayload(request.payload);
    const { playlistId } = request.params;
    const { targetEmail } = request.payload;
    const { id: credentialId } = request.auth.credentials;

    // Validasi kepemilikan playlist
    await this._playlistService.verifyPlaylistOwner(playlistId, credentialId);

    // Kirim pesan ke RabbitMQ
    await this._producerService.sendMessage('export:playlists', { playlistId, targetEmail });

    const response = h.response({
      status: 'success',
      message: 'Permintaan anda sedang diproses',
    });
    response.code(201);
    return response;
  }
}

module.exports = ExportsHandler;