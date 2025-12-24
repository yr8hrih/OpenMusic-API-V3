const ClientError = require('../../exception/ClientError');

class CollaborationsHandler {
  constructor(collaborationsService, playlistsService, usersService, validator) {
    this._service = collaborationsService;
    this._playlistsService = playlistsService;
    this._usersService = usersService;
    this._validator = validator;

    this.postCollaborationHandler = this.postCollaborationHandler.bind(this);
    this.deleteCollaborationHandler = this.deleteCollaborationHandler.bind(this);
  }

  async postCollaborationHandler(request, h) {
    try {
      this._validator.validateCollaborationPayload(request.payload);
      const { playlistId, userId } = request.payload;
      const { id: credentialId } = request.auth.credentials;

      // only owner can add collaborator
      await this._playlistsService.verifyPlaylistOwner(playlistId, credentialId);

      // optionally validate user exists
      await this._usersService.getUserById(userId);

      const collaborationId = await this._service.addCollaboration({ playlistId, userId });

      const response = h.response({
        status: 'success',
        data: { collaborationId },
      });
      response.code(201);
      return response;
    } catch (error) {
      if (error instanceof ClientError) {
        return h.response({ status: 'fail', message: error.message }).code(error.statusCode);
      }

      // map known service errors to appropriate statuses
      if (error.message === 'PLAYLIST_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'Playlist tidak ditemukan' }).code(404);
      }
      if (error.message === 'USER_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'User tidak ditemukan' }).code(404);
      }
      if (error.message === 'NOT_PLAYLIST_OWNER') {
        return h.response({ status: 'fail', message: 'Anda bukan owner playlist' }).code(403);
      }

      // server error
      throw error;
    }
  }

  async deleteCollaborationHandler(request, h) {
    try {
      this._validator.validateCollaborationPayload(request.payload);
      const { playlistId, userId } = request.payload;
      const { id: credentialId } = request.auth.credentials;

      // only owner can remove collaborator
      await this._playlistsService.verifyPlaylistOwner(playlistId, credentialId);

      await this._service.deleteCollaboration({ playlistId, userId });

      return { status: 'success', message: 'Kolaborasi berhasil dihapus' };
    } catch (error) {
      if (error instanceof ClientError) {
        return h.response({ status: 'fail', message: error.message }).code(error.statusCode);
      }
      if (error.message === 'PLAYLIST_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'Playlist tidak ditemukan' }).code(404);
      }
      if (error.message === 'NOT_PLAYLIST_OWNER') {
        return h.response({ status: 'fail', message: 'Anda bukan owner playlist' }).code(403);
      }

      throw error;
    }
  }
}

module.exports = CollaborationsHandler;