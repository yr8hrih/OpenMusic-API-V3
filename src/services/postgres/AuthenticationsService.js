const pool = require('../../db/pool');

class AuthenticationsService {
  async addToken(token, owner) {
    const query = { text: 'INSERT INTO authentications(token) VALUES($1)', values: [token] };
    await pool.query(query);
  }

  async verifyToken(token) {
    const query = { text: 'SELECT token FROM authentications WHERE token=$1', values: [token] };
    const result = await pool.query(query);
    if (result.rowCount === 0) {
      throw new Error('REFRESH_TOKEN_NOT_FOUND');
    }
  }

  async deleteToken(token) {
    const query = { text: 'DELETE FROM authentications WHERE token=$1', values: [token] };
    await pool.query(query);
  }
}

module.exports = AuthenticationsService;