const Joi = require('joi');

const postSongSchema = Joi.object({
  title: Joi.string().min(1).required(),
  // tambahkan rentang tahun agar lebih ketat (opsional tapi direkomendasikan)
  year: Joi.number().integer().min(1900).max(new Date().getFullYear()).required(),
  performer: Joi.string().min(1).required(),
  genre: Joi.string().allow('', null),
  // jadikan duration wajib dan positif agar payload minimal ditolak
  duration: Joi.number().integer().min(1).required(),
  albumId: Joi.string().allow('', null),
});

const putSongSchema = postSongSchema; // same validation for PUT

module.exports = { postSongSchema, putSongSchema };