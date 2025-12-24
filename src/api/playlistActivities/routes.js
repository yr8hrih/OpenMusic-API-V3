const Joi = require('joi'); // optional if you want inline schema
const { paramsSchema } = require('./schemas');

const routes = (handler) => [
  {
    method: 'GET',
    path: '/playlists/{id}/activities',
    handler: (request, h) => handler.getPlaylistActivitiesHandler(request, h),
    options: {
      auth: 'openmusic_jwt',
      validate: {
        params: paramsSchema, // gunakan schema dari ./schemas.js
        failAction: (request, h, err) => {
          // supaya Joi error akan diteruskan ke onPreResponse global handler
          throw err;
        },
      },
    },
  },
];

module.exports = routes;