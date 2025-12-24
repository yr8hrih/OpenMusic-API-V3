require('dotenv').config();
const Hapi = require('@hapi/hapi');
const Jwt = require('hapi-auth-jwt2');

// Services & Cache
const UsersService = require('./services/postgres/UsersService');
const AuthenticationsService = require('./services/postgres/AuthenticationsService');
const AlbumsService = require('./services/postgres/AlbumsService');
const SongsService = require('./services/postgres/SongsService');
const PlaylistsService = require('./services/postgres/PlaylistsService');
const CollaborationsService = require('./services/postgres/CollaborationsService');
const PlaylistActivitiesService = require('./services/postgres/PlaylistActivitiesService');
const CacheService = require('./services/redis/CacheService');
const ProducerService = require('./messageBroker/ProducerService'); // RabbitMQ producer

// API plugins
const users = require('./api/users');
const authentications = require('./api/authentications');
const albums = require('./api/albums');
const songs = require('./api/songs');
const playlists = require('./api/playlists');
const collaborations = require('./api/collaborations');
const playlistActivities = require('./api/playlistActivities');
const exportsPlugin = require('./api/exports'); // IMPORT PLUGIN EXPORTS

// Validators
const validators = require('./validator');
const ExportsValidator = require('./validator/ExportsValidator'); // VALIDATOR EXPORTS

// JWT utils
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('./utils/tokenManager');

const init = async () => {
  const server = Hapi.server({
    port: process.env.PORT || 5000,
    host: process.env.HOST || 'localhost',
    routes: { cors: true },
  });

  // ===== AUTH REGISTRATION & STRATEGY =====
  await server.register(Jwt);

  server.auth.strategy('openmusic_jwt', 'jwt', {
    key: process.env.ACCESS_TOKEN_KEY,
    validate: async (decoded, request, h) => {
      if (!decoded || !decoded.userId) {
        return { isValid: false };
      }
      return { isValid: true, credentials: { id: decoded.userId } };
    },
    verifyOptions: { algorithms: ['HS256'] },
  });

  // ===== SERVICE INSTANTIATION =====
  const cacheService = new CacheService();
  const usersService = new UsersService();
  const authenticationsService = new AuthenticationsService();
  const albumsService = new AlbumsService({ cacheService });
  const songsService = new SongsService();
  const playlistsService = new PlaylistsService();
  const collaborationsService = new CollaborationsService();
  const activitiesService = new PlaylistActivitiesService();

  // ===== REGISTER ALL PLUGINS AT ONCE! =====
  await server.register([
    { plugin: users, options: { service: usersService, validator: validators.UsersValidator } },
    {
      plugin: authentications,
      options: {
        authService: authenticationsService,
        usersService,
        tokenManager: { generateAccessToken, generateRefreshToken, verifyRefreshToken },
        validator: validators.AuthenticationsValidator,
      },
    },
    { plugin: albums, options: { service: albumsService, validator: validators.AlbumsValidator } },
    { plugin: songs, options: { service: songsService, validator: validators.SongsValidator } },
    {
      plugin: playlists,
      options: {
        service: playlistsService,
        songsService,
        validators: {
          playlists: validators.PlaylistsValidator,
          playlistSongs: validators.PlaylistSongsValidator,
        },
        activitiesService: activitiesService,
      },
    },
    { plugin: collaborations, options: { collaborationsService: collaborationsService, playlistsService, usersService, validator: validators.CollaborationsValidator } },
    { plugin: playlistActivities, options: { activitiesService, playlistsService } },
    // === REGISTER EXPORTS PLUGIN DISINI! ===
    {
      plugin: exportsPlugin,
      options: {
        producerService: ProducerService,
        playlistService: playlistsService,
        validator: ExportsValidator,
      }
    },
  ]);

  // ===== GLOBAL ERROR HANDLER =====
  server.ext('onPreResponse', (request, h) => {
    const { response } = request;
    const ClientError = require('./exception/ClientError');

    if (response instanceof Error) {
      if (response instanceof ClientError) {
        const res = h.response({ status: 'fail', message: response.message });
        res.code(response.statusCode || 400);
        return res;
      }
      if (response.isBoom && response.output && response.output.statusCode < 500) {
        const statusCode = response.output.statusCode;
        const message = (response.output && response.output.payload && response.output.payload.message)
          ? response.output.payload.message
          : 'Terjadi kesalahan pada client';
        const res = h.response({ status: 'fail', message });
        res.code(statusCode);
        return res;
      }
      const res = h.response({
        status: 'error',
        message: 'Maaf, terjadi kegagalan pada server kami.',
      });
      res.code(500);
      console.error(response);
      return res;
    }
    return h.continue;
  });

  await server.start();
  console.log(`Server berjalan pada ${server.info.uri}`);
};

process.on('unhandledRejection', (err) => {
  console.error(err);
  process.exit(1);
});

init();