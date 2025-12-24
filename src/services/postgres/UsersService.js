const pool = require('../../db/pool');
const { generateId } = require('../../utils/idGenerator');
const bcrypt = require('bcrypt');

class UsersService {
  async addUser({ username, password, fullname }) {
    await this.verifyNewUsername(username);
    const id = generateId('user-');
    const hashed = await bcrypt.hash(password, 10);

    const query = {
      text: 'INSERT INTO users(id, username, password, fullname) VALUES($1,$2,$3,$4) RETURNING id',
      values: [id, username, hashed, fullname],
    };

    const result = await pool.query(query);
    return result.rows[0].id;
  }

  async verifyNewUsername(username) {
    const query = { text: 'SELECT username FROM users WHERE username=$1', values: [username] };
    const result = await pool.query(query);
    if (result.rowCount > 0) {
      throw new Error('USERNAME_CONFLICT');
    }
  }

  async getPasswordByUsername(username) {
    const query = { text: 'SELECT id, password FROM users WHERE username=$1', values: [username] };
    const result = await pool.query(query);
    if (result.rowCount === 0) {
      throw new Error('USER_NOT_FOUND');
    }
    return result.rows[0];
  }

  async getUserById(id) {
    const query = { text: 'SELECT id, username, fullname FROM users WHERE id=$1', values: [id] };
    const result = await pool.query(query);
    if (result.rowCount === 0) throw new Error('USER_NOT_FOUND');
    return result.rows[0];
  }
}

module.exports = UsersService;