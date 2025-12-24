const { createClient } = require('redis');

class CacheService {
  constructor() {
    this._client = createClient({
      socket: {
        host: process.env.REDIS_SERVER,
      },
    });

    this._client.on('error', (err) => {
      console.error('Redis Client Error', err);
    });

    // WAJIB connect di awal!
    this._client.connect();
  }

  async set(key, value, expirationInSeconds = 1800) {
    await this._client.set(key, value, { EX: expirationInSeconds }); // seconds
  }

  async get(key) {
    return this._client.get(key);
  }

  async del(key) {
    await this._client.del(key);
  }
}

module.exports = CacheService;