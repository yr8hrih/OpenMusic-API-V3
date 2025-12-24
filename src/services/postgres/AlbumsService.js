const pool = require('../../db/pool');
const { generateId } = require('../../utils/idGenerator');

class AlbumsService {
  constructor({ cacheService } = {}) { // Tambahkan cacheService
    this._cacheService = cacheService;
  }

  async addAlbum({ name, year }) {
    const id = generateId('album-');
    const query = {
      text: 'INSERT INTO albums(id, name, year) VALUES($1, $2, $3) RETURNING id',
      values: [id, name, year],
    };
    const result = await pool.query(query);
    return result.rows[0].id;
  }

  async getAlbumById(id) {
    const albumQuery = { text: 'SELECT id, name, year FROM albums WHERE id=$1', values: [id] };
    const albumRes = await pool.query(albumQuery);
    if (albumRes.rowCount === 0) throw new Error('ALBUM_NOT_FOUND');
    const album = albumRes.rows[0];

    const songsQuery = { text: 'SELECT id, title, performer FROM songs WHERE "albumId"=$1', values: [id] };
    const songsRes = await pool.query(songsQuery);

    return { ...album, songs: songsRes.rows };
  }

  async editAlbumById(id, { name, year }) {
    const query = {
      text: 'UPDATE albums SET name = $1, year = $2 WHERE id = $3 RETURNING id',
      values: [name, year, id],
    };
    const result = await pool.query(query);
    if (result.rowCount === 0) {
      const error = new Error('ALBUM_NOT_FOUND');
      throw error;
    }
  }

  async deleteAlbumById(id) {
    const query = {
      text: 'DELETE FROM albums WHERE id = $1 RETURNING id',
      values: [id],
    };
    const result = await pool.query(query);
    if (result.rowCount === 0) {
      const error = new Error('ALBUM_NOT_FOUND');
      throw error;
    }
  }

  // ==================== MULAI KODE BARU UNTUK LIKE DENGAN CACHE ====================

  async getAlbumLikes(albumId) {
    const cacheKey = `album_likes:${albumId}`;
    if (this._cacheService) {
      // Cek cache redis dulu
      const cached = await this._cacheService.get(cacheKey);
      if (cached) {
        return { likes: Number(cached), fromCache: true };
      }
    }
    // Query jumlah like dari database
    const query = {
      text: 'SELECT COUNT(*) FROM user_album_likes WHERE album_id = $1',
      values: [albumId],
    };
    const result = await pool.query(query);
    const likes = Number(result.rows[0].count);

    // Simpan ke cache
    if (this._cacheService) {
      await this._cacheService.set(cacheKey, likes);
    }

    return { likes, fromCache: false };
  }

  async deleteAlbumLikesCache(albumId) {
    if (this._cacheService) {
      const cacheKey = `album_likes:${albumId}`;
      await this._cacheService.del(cacheKey);
    }
  }
}

module.exports = AlbumsService;