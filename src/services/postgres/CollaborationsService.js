const { generateId } = require('../../utils/idGenerator');
const pool = require('../../db/pool');

class CollaborationsService {
  async addCollaboration({ playlistId, userId }) {
    const id = generateId('collab-');
    const query = {
      text: 'INSERT INTO collaborations(id, playlist_id, user_id) VALUES($1,$2,$3) RETURNING id',
      values: [id, playlistId, userId],
    };
    const result = await pool.query(query);
    return result.rows[0].id;
  }

  async deleteCollaboration({ playlistId, userId }) {
    const query = { text: 'DELETE FROM collaborations WHERE playlist_id=$1 AND user_id=$2', values: [playlistId, userId] };
    await pool.query(query);
  }
}

module.exports = CollaborationsService;