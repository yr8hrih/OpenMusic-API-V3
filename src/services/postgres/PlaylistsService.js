const pool = require('../../db/pool');
const { generateId } = require('../../utils/idGenerator');

class PlaylistsService {
  async addPlaylist({ name, owner }) {
    const id = generateId('playlist-');
    const query = { text: 'INSERT INTO playlists(id, name, owner) VALUES($1,$2,$3) RETURNING id', values: [id, name, owner] };
    const result = await pool.query(query);
    return result.rows[0].id;
  }

  async getPlaylistsByUser(userId) {
    // playlists owned by user
    const query = {
      text: `SELECT p.id, p.name, u.username
             FROM playlists p
             JOIN users u ON p.owner = u.id
             WHERE p.owner = $1
             UNION
             SELECT p.id, p.name, u.username
             FROM playlists p
             JOIN collaborations c ON p.id = c.playlist_id
             JOIN users u ON p.owner = u.id
             WHERE c.user_id = $1`,
      values: [userId],
    };
    const result = await pool.query(query);
    return result.rows;
  }

  async verifyPlaylistOwner(playlistId, owner) {
    const query = { text: 'SELECT owner FROM playlists WHERE id=$1', values: [playlistId] };
    const result = await pool.query(query);
    if (result.rowCount === 0) throw new Error('PLAYLIST_NOT_FOUND');
    if (result.rows[0].owner !== owner) throw new Error('NOT_PLAYLIST_OWNER');
  }

  async addSongToPlaylist({ playlistId, songId }) {
    const id = generateId('playlistsong-');
    const query = { text: 'INSERT INTO playlistsongs(id, playlist_id, song_id) VALUES($1,$2,$3)', values: [id, playlistId, songId] };
    await pool.query(query);
  }

  async getSongsFromPlaylist(playlistId) {
    const playlistQuery = {
      text: `SELECT p.id, p.name, u.username
             FROM playlists p
             JOIN users u ON p.owner = u.id
             WHERE p.id = $1`,
      values: [playlistId],
    };
    const playlistRes = await pool.query(playlistQuery);
    if (playlistRes.rowCount === 0) throw new Error('PLAYLIST_NOT_FOUND');
    const playlist = playlistRes.rows[0];

    const songsQuery = {
      text: `SELECT s.id, s.title, s.performer
             FROM playlistsongs ps
             JOIN songs s ON ps.song_id = s.id
             WHERE ps.playlist_id = $1`,
      values: [playlistId],
    };
    const songsRes = await pool.query(songsQuery);
    return { ...playlist, songs: songsRes.rows };
  }

  async deleteSongFromPlaylist({ playlistId, songId }) {
    const query = { text: 'DELETE FROM playlistsongs WHERE playlist_id=$1 AND song_id=$2', values: [playlistId, songId] };
    await pool.query(query);
  }

  async deletePlaylist(playlistId) {
    const query = { text: 'DELETE FROM playlists WHERE id=$1', values: [playlistId] };
    await pool.query(query);
  }

  async isCollaborator(playlistId, userId) {
    const query = { text: 'SELECT id FROM collaborations WHERE playlist_id=$1 AND user_id=$2', values: [playlistId, userId] };
    const result = await pool.query(query);
    return result.rowCount > 0;
  }

  async verifyPlaylistAccess(playlistId, userId) {
    // owner?
    const ownerQuery = { text: 'SELECT owner FROM playlists WHERE id=$1', values: [playlistId] };
    const ownerRes = await pool.query(ownerQuery);
    if (ownerRes.rowCount === 0) throw new Error('PLAYLIST_NOT_FOUND');
    if (ownerRes.rows[0].owner === userId) return;
    // collaborator?
    const collQuery = { text: 'SELECT id FROM collaborations WHERE playlist_id=$1 AND user_id=$2', values: [playlistId, userId] };
    const collRes = await pool.query(collQuery);
    if (collRes.rowCount > 0) return;
    throw new Error('FORBIDDEN');
  }
}

module.exports = PlaylistsService;