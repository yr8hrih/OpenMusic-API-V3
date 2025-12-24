const pool = require('../../db/pool');
const { generateId } = require('../../utils/idGenerator');

class SongsService {
  async addSong({ title, year, performer, genre, duration, albumId }) {
    const id = generateId('song-');
    const query = {
      text: 'INSERT INTO songs(id, title, year, performer, genre, duration, "albumId") VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id',
      values: [id, title, year, performer, genre || null, duration || null, albumId || null],
    };
    const result = await pool.query(query);
    return result.rows[0].id;
  }

  async getSongs({ title = '', performer = '' } = {}) {
    const titlePattern = `%${title}%`;
    const performerPattern = `%${performer}%`;

    const query = {
      text: `SELECT id, title, performer
             FROM songs
             WHERE title ILIKE $1 AND performer ILIKE $2
             ORDER BY title`,
      values: [titlePattern, performerPattern],
    };
    const result = await pool.query(query);
    return result.rows;
  }

  async getSongById(id) {
    const query = {
      text: 'SELECT id, title, year, performer, genre, duration, "albumId" FROM songs WHERE id=$1',
      values: [id],
    };
    const result = await pool.query(query);
    if (result.rowCount === 0) {
      const error = new Error('SONG_NOT_FOUND');
      throw error;
    }
    return result.rows[0];
  }

  async editSongById(id, { title, year, performer, genre, duration, albumId }) {
    const query = {
      text: `UPDATE songs
             SET title=$1, year=$2, performer=$3, genre=$4, duration=$5, "albumId"=$6
             WHERE id=$7 RETURNING id`,
      values: [title, year, performer, genre || null, duration || null, albumId || null, id],
    };
    const result = await pool.query(query);
    if (result.rowCount === 0) {
      const error = new Error('SONG_NOT_FOUND');
      throw error;
    }
  }

  async deleteSongById(id) {
    const query = { text: 'DELETE FROM songs WHERE id=$1 RETURNING id', values: [id] };
    const result = await pool.query(query);
    if (result.rowCount === 0) {
      const error = new Error('SONG_NOT_FOUND');
      throw error;
    }
  }

  async isSongExist(id) {
    const q = { text: 'SELECT id FROM songs WHERE id=$1', values: [id] };
    const r = await pool.query(q);
    return r.rowCount > 0;
  }
}

module.exports = SongsService;