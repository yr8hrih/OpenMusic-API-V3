const Joi = require('joi');
const { postSongSchema, putSongSchema } = require('./schemas');

const routes = (handler) => [
  {
    method: 'POST',
    path: '/songs',
    handler: (request, h) => handler.postSongHandler(request, h),
    options: {
      validate: {
        payload: postSongSchema,
        failAction: (request, h, err) => { throw err; }, // let onPreResponse format error
      },
    },
  },
  {
    method: 'GET',
    path: '/songs',
    handler: (request, h) => handler.getSongsHandler(request, h),
    options: {
      validate: {
        query: Joi.object({
          title: Joi.string().allow('', null),
          performer: Joi.string().allow('', null),
        }),
        failAction: (request, h, err) => { throw err; },
      },
    },
  },
  {
    method: 'GET',
    path: '/songs/{id}',
    handler: (request, h) => handler.getSongByIdHandler(request, h),
  },
  {
    method: 'PUT',
    path: '/songs/{id}',
    handler: (request, h) => handler.putSongByIdHandler(request, h),
    options: {
      validate: {
        payload: putSongSchema,
        failAction: (request, h, err) => { throw err; },
      },
    },
  },
  {
    method: 'DELETE',
    path: '/songs/{id}',
    handler: (request, h) => handler.deleteSongByIdHandler(request, h),
  },
];

module.exports = routes;