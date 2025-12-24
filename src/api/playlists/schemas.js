const Joi = require('joi');

/**
 * Payload for creating a playlist (POST /playlists)
 * - name: required non-empty string
 */
const createPlaylistSchema = Joi.object({
  name: Joi.string().min(1).required(),
});

/**
 * Payload for adding/removing a song to/from a playlist (POST/DELETE /playlists/{id}/songs)
 * - songId: required non-empty string
 */
const addSongSchema = Joi.object({
  songId: Joi.string().min(1).required(),
});

/**
 * Params schema for routes that use {id} path param (e.g. /playlists/{id})
 */
const paramsSchema = Joi.object({
  id: Joi.string().required(),
});

module.exports = {
  createPlaylistSchema,
  addSongSchema,
  paramsSchema,
};