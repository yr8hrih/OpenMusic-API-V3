const ClientError = require('../../exception/ClientError');

const autoBind = require('auto-bind');
class AlbumsHandler {
  constructor(service, validator) {
    this._service = service;
    this._validator = validator;
    autoBind(this); 

    this.postAlbumHandler = this.postAlbumHandler.bind(this);
    this.getAlbumByIdHandler = this.getAlbumByIdHandler.bind(this);
    this.putAlbumByIdHandler = this.putAlbumByIdHandler.bind(this);
    this.deleteAlbumByIdHandler = this.deleteAlbumByIdHandler.bind(this);
    this.getAlbumLikesHandler = this.getAlbumLikesHandler.bind(this);
    this.postAlbumLikeHandler = this.postAlbumLikeHandler.bind(this);
    this.deleteAlbumLikeHandler = this.deleteAlbumLikeHandler.bind(this);
  }

  async postAlbumHandler(request, h) {
    try {
      this._validator.validateAlbumPayload(request.payload);
      const { name, year } = request.payload;
      const albumId = await this._service.addAlbum({ name, year });

      const response = h.response({
        status: 'success',
        data: {
          albumId,
        },
      });
      response.code(201);
      return response;
    } catch (error) {
      if (error instanceof ClientError) {
        return h
          .response({ status: 'fail', message: error.message })
          .code(error.statusCode);
      }
      throw error;
    }
  }

  async getAlbumByIdHandler(request, h) {
    try {
      const { id } = request.params;
      const album = await this._service.getAlbumById(id);
      return {
        status: 'success',
        data: { album },
      };
    } catch (error) {
      if (error instanceof ClientError) {
        return h
          .response({ status: 'fail', message: error.message })
          .code(error.statusCode);
      }
      if (error.message === 'ALBUM_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'Album tidak ditemukan' }).code(404);
      }
      throw error;
    }
  }

  async putAlbumByIdHandler(request, h) {
    try {
      this._validator.validateAlbumPayload(request.payload);
      const { id } = request.params;
      await this._service.editAlbumById(id, request.payload);
      return {
        status: 'success',
        message: 'Album berhasil diperbarui',
      };
    } catch (error) {
      if (error instanceof ClientError) {
        return h
          .response({ status: 'fail', message: error.message })
          .code(error.statusCode);
      }
      if (error.message === 'ALBUM_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'Album tidak ditemukan' }).code(404);
      }
      throw error;
    }
  }

  async deleteAlbumByIdHandler(request, h) {
    try {
      const { id } = request.params;
      await this._service.deleteAlbumById(id);
      return {
        status: 'success',
        message: 'Album berhasil dihapus',
      };
    } catch (error) {
      if (error instanceof ClientError) {
        return h
          .response({ status: 'fail', message: error.message })
          .code(error.statusCode);
      }
      if (error.message === 'ALBUM_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'Album tidak ditemukan' }).code(404);
      }
      throw error;
    }
  }

  // GET /albums/{id}/likes
  async getAlbumLikesHandler(request, h) {
    try {
      const { id } = request.params;
      const { likes, fromCache } = await this._service.getAlbumLikes(id);

      const response = h.response({
        status: 'success',
        data: { likes },
      });

      if (fromCache) {
        response.header('X-Data-Source', 'cache');
      }

      return response;
    } catch (error) {
      if (error instanceof ClientError) {
        return h
          .response({ status: 'fail', message: error.message })
          .code(error.statusCode);
      }
      if (error.message === 'ALBUM_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'Album tidak ditemukan' }).code(404);
      }
      throw error;
    }
  }

  // POST /albums/{id}/likes
  async postAlbumLikeHandler(request, h) {
    try {
      const { id: albumId } = request.params;
      const { id: userId } = request.auth.credentials;

      // Cek/Insert like
      await this._service.addLikeToAlbum(userId, albumId);

      // Invalidasi cache
      await this._service.deleteAlbumLikesCache(albumId);

      return h.response({
        status: 'success',
        message: 'Berhasil menyukai album',
      }).code(201);
    } catch (error) {
      if (error instanceof ClientError) {
        return h
          .response({ status: 'fail', message: error.message })
          .code(error.statusCode);
      }
      if (error.message === 'ALREADY_LIKED') {
        return h.response({ status: 'fail', message: 'Anda sudah menyukai album ini' }).code(400);
      }
      if (error.message === 'ALBUM_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'Album tidak ditemukan' }).code(404);
      }
      throw error;
    }
  }

  // DELETE /albums/{id}/likes
  async deleteAlbumLikeHandler(request, h) {
    try {
      const { id: albumId } = request.params;
      const { id: userId } = request.auth.credentials;

      // Remove like
      await this._service.removeLikeFromAlbum(userId, albumId);

      // Invalidasi cache
      await this._service.deleteAlbumLikesCache(albumId);

      return {
        status: 'success',
        message: 'Berhasil batal menyukai album',
      };
    } catch (error) {
      if (error instanceof ClientError) {
        return h
          .response({ status: 'fail', message: error.message })
          .code(error.statusCode);
      }
      if (error.message === 'NOT_LIKED') {
        return h.response({ status: 'fail', message: 'Anda belum menyukai album ini' }).code(400);
      }
      if (error.message === 'ALBUM_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'Album tidak ditemukan' }).code(404);
      }
      throw error;
    }
  }

}

module.exports = AlbumsHandler;