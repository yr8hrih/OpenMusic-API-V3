const ClientError = require('../../exception/ClientError');

class SongsHandler {
  constructor(service, validator) {
    if (!service) throw new Error('SongsHandler requires "service" option');
    if (!validator) throw new Error('SongsHandler requires "validator" option');

    this._service = service;
    this._validator = validator;

    this.postSongHandler = this.postSongHandler.bind(this);
    this.getSongsHandler = this.getSongsHandler.bind(this);
    this.getSongByIdHandler = this.getSongByIdHandler.bind(this);
    this.putSongByIdHandler = this.putSongByIdHandler.bind(this);
    this.deleteSongByIdHandler = this.deleteSongByIdHandler.bind(this);
  }

  async postSongHandler(request, h) {
    try {
      console.log('[DEBUG] POST /songs payload:', JSON.stringify(request.payload));
      // pastikan validator dipanggil
      if (this._validator && typeof this._validator.validateSongPayload === 'function') {
        console.log('[DEBUG] Calling validateSongPayload');
        this._validator.validateSongPayload(request.payload);
        console.log('[DEBUG] validateSongPayload passed');
      } else {
        console.log('[DEBUG] Validator missing or method validateSongPayload not found');
      }

      const songId = await this._service.addSong(request.payload);
      console.log('[DEBUG] service.addSong returned id:', songId);
      const response = h.response({ status: 'success', data: { songId } });
      response.code(201);
      return response;
    } catch (error) {
      console.error('[DEBUG] postSongHandler error:', error && error.message);
      if (error instanceof ClientError) {
        return h.response({ status: 'fail', message: error.message }).code(error.statusCode || 400);
      }
      throw error;
    }
  }

  async getSongsHandler(request, h) {
    try {
      const { title = '', performer = '' } = request.query || {};
      const songs = await this._service.getSongs({ title, performer });
      // ensure only the fields expected by tests are returned
      const mapped = songs.map((s) => ({ id: s.id, title: s.title, performer: s.performer }));
      return { status: 'success', data: { songs: mapped } };
    } catch (error) {
      if (error instanceof ClientError) {
        return h.response({ status: 'fail', message: error.message }).code(error.statusCode || 400);
      }
      throw error;
    }
  }

  async getSongByIdHandler(request, h) {
    try {
      const { id } = request.params;
      const song = await this._service.getSongById(id);
      return { status: 'success', data: { song } };
    } catch (error) {
      if (error instanceof ClientError) {
        return h.response({ status: 'fail', message: error.message }).code(error.statusCode || 400);
      }
      if (error.message === 'SONG_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'Song tidak ditemukan' }).code(404);
      }
      throw error;
    }
  }

  async putSongByIdHandler(request, h) {
    try {
      this._validator.validateSongPayload(request.payload);
      const { id } = request.params;
      await this._service.editSongById(id, request.payload);
      return { status: 'success', message: 'Lagu berhasil diperbarui' };
    } catch (error) {
      if (error instanceof ClientError) {
        return h.response({ status: 'fail', message: error.message }).code(error.statusCode || 400);
      }
      if (error.message === 'SONG_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'Song tidak ditemukan' }).code(404);
      }
      throw error;
    }
  }

  async deleteSongByIdHandler(request, h) {
    try {
      const { id } = request.params;
      await this._service.deleteSongById(id);
      return { status: 'success', message: 'Lagu berhasil dihapus' };
    } catch (error) {
      if (error instanceof ClientError) {
        return h.response({ status: 'fail', message: error.message }).code(error.statusCode || 400);
      }
      if (error.message === 'SONG_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'Song tidak ditemukan' }).code(404);
      }
      throw error;
    }
  }
}

module.exports = SongsHandler;