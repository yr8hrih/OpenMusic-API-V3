const Joi = require('joi');
const { albumPayloadSchema } = require('./schemas');

const routes = (handler) => [
  {
    method: 'POST',
    path: '/albums',
    handler: (request, h) => handler.postAlbumHandler(request, h),
    options: {
      validate: {
        payload: albumPayloadSchema,
        failAction: (request, h, err) => { throw err; },
      },
    },
  },
  {
    method: 'GET',
    path: '/albums/{id}',
    handler: (request, h) => handler.getAlbumByIdHandler(request, h), // <<< PENYELESAIAN!
  },
  {
    method: 'GET',
    path: '/albums/{id}/likes',
    handler: (request, h) => handler.getAlbumLikesHandler(request, h),
    options: {
      auth: false, // atau true sesuai kebutuhan
    }
  },
  {
    method: 'PUT',
    path: '/albums/{id}',
    handler: (request, h) => handler.putAlbumByIdHandler(request, h),
    options: {
      validate: {
        payload: albumPayloadSchema,
        failAction: (request, h, err) => { throw err; },
      },
    },
  },
  {
    method: 'DELETE',
    path: '/albums/{id}',
    handler: (request, h) => handler.deleteAlbumByIdHandler(request, h),
  },
];

module.exports = routes;