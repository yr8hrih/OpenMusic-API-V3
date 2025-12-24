const ClientError = require('../../exception/ClientError');

function missingValidator(name) {
  return {
    validateCreatePlaylistPayload() {
      throw new ClientError(`Validator missing: ${name}.validateCreatePlaylistPayload`);
    },
    validateAddSongPayload() {
      throw new ClientError(`Validator missing: ${name}.validateAddSongPayload`);
    },
  };
}

class PlaylistsHandler {
  // expects validators object: { playlists, playlistSongs }
  constructor(playlistsService, songsService, validators = {}, activitiesService) {
    this._service = playlistsService;
    this._songsService = songsService;

    this._validator = (validators && validators.playlists) ? validators.playlists : missingValidator('playlists');
    this._playlistSongsValidator = (validators && validators.playlistSongs) ? validators.playlistSongs : missingValidator('playlistSongs');

    this._activitiesService = activitiesService;

    this.postPlaylistHandler = this.postPlaylistHandler.bind(this);
    this.getPlaylistsHandler = this.getPlaylistsHandler.bind(this);
    this.deletePlaylistHandler = this.deletePlaylistHandler.bind(this);
    this.postSongToPlaylistHandler = this.postSongToPlaylistHandler.bind(this);
    this.getSongsFromPlaylistHandler = this.getSongsFromPlaylistHandler.bind(this);
    this.deleteSongFromPlaylistHandler = this.deleteSongFromPlaylistHandler.bind(this);
  }

  async postPlaylistHandler(request, h) {
    try {
      this._validator.validateCreatePlaylistPayload(request.payload);
      const { name } = request.payload;
      const { id: owner } = request.auth.credentials;
      const playlistId = await this._service.addPlaylist({ name, owner });
      const response = h.response({ status: 'success', data: { playlistId } });
      response.code(201);
      return response;
    } catch (err) {
      if (err instanceof ClientError) {
        return h.response({ status: 'fail', message: err.message }).code(err.statusCode || 400);
      }
      throw err;
    }
  }

  async getPlaylistsHandler(request, h) {
    const { id } = request.auth.credentials;
    const playlists = await this._service.getPlaylistsByUser(id);
    return { status: 'success', data: { playlists } };
  }

  async deletePlaylistHandler(request, h) {
    const { id } = request.params;
    const { id: credentialId } = request.auth.credentials;
    try {
      await this._service.verifyPlaylistOwner(id, credentialId);
      await this._service.deletePlaylist(id);
      return { status: 'success', message: 'Playlist berhasil dihapus' };
    } catch (err) {
      if (err.message === 'PLAYLIST_NOT_FOUND') return h.response({ status: 'fail', message: 'Playlist tidak ditemukan' }).code(404);
      if (err.message === 'NOT_PLAYLIST_OWNER') return h.response({ status: 'fail', message: 'Anda bukan owner playlist' }).code(403);
      throw err;
    }
  }

  async postSongToPlaylistHandler(request, h) {
    try {
      this._playlistSongsValidator.validateAddSongPayload(request.payload);
      const { songId } = request.payload;
      const playlistId = request.params.id;
      const { id: userId } = request.auth.credentials;

      // verify song exists -> return 404 if not found (tests expect 404)
      const exists = await this._songsService.isSongExist(songId);
      if (!exists) return h.response({ status: 'fail', message: 'Lagu tidak ditemukan' }).code(404);

      // verify access (owner or collaborator)
      try {
        await this._service.verifyPlaylistAccess(playlistId, userId);
      } catch (err) {
        if (err.message === 'PLAYLIST_NOT_FOUND') return h.response({ status: 'fail', message: 'Playlist tidak ditemukan' }).code(404);
        return h.response({ status: 'fail', message: 'Anda tidak berhak mengakses resource ini' }).code(403);
      }

      await this._service.addSongToPlaylist({ playlistId, songId });

      if (this._activitiesService && typeof this._activitiesService.addActivity === 'function') {
        await this._activitiesService.addActivity({ playlistId, songId, userId, action: 'add' });
      }

      const response = h.response({ status: 'success', message: 'Lagu berhasil ditambahkan ke playlist' });
      response.code(201);
      return response;
    } catch (err) {
      if (err instanceof ClientError) {
        return h.response({ status: 'fail', message: err.message }).code(err.statusCode || 400);
      }
      throw err;
    }
  }

  async getSongsFromPlaylistHandler(request, h) {
    const playlistId = request.params.id;
    const { id: userId } = request.auth.credentials;
    try {
      await this._service.verifyPlaylistAccess(playlistId, userId);
      const playlist = await this._service.getSongsFromPlaylist(playlistId);
      return { status: 'success', data: { playlist } };
    } catch (err) {
      if (err.message === 'PLAYLIST_NOT_FOUND') return h.response({ status: 'fail', message: 'Playlist tidak ditemukan' }).code(404);
      if (err.message === 'FORBIDDEN') return h.response({ status: 'fail', message: 'Anda tidak berhak mengakses resource ini' }).code(403);
      throw err;
    }
  }

  async deleteSongFromPlaylistHandler(request, h) {
    try {
      this._playlistSongsValidator.validateAddSongPayload(request.payload);
      const playlistId = request.params.id;
      const { songId } = request.payload;
      const { id: userId } = request.auth.credentials;

      try {
        await this._service.verifyPlaylistAccess(playlistId, userId);
      } catch (err) {
        if (err.message === 'PLAYLIST_NOT_FOUND') return h.response({ status: 'fail', message: 'Playlist tidak ditemukan' }).code(404);
        return h.response({ status: 'fail', message: 'Anda tidak berhak mengakses resource ini' }).code(403);
      }

      await this._service.deleteSongFromPlaylist({ playlistId, songId });

      if (this._activitiesService && typeof this._activitiesService.addActivity === 'function') {
        await this._activitiesService.addActivity({ playlistId, songId, userId, action: 'delete' });
      }

      return { status: 'success', message: 'Lagu berhasil dihapus dari playlist' };
    } catch (err) {
      if (err instanceof ClientError) {
        return h.response({ status: 'fail', message: err.message }).code(err.statusCode || 400);
      }
      throw err;
    }
  }
}

module.exports = PlaylistsHandler;