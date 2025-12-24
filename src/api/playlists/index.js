const PlaylistsHandler = require('./handler');
const routes = require('./routes');

module.exports = {
  name: 'playlists',
  version: '1.0.0',
  register: async (server, { service, songsService, validators, activitiesService }) => {
    // validators diharapkan menjadi objek:
    // { playlists: <PlaylistsValidator>, playlistSongs: <PlaylistSongsValidator> }
    const handler = new PlaylistsHandler(service, songsService, validators, activitiesService);
    server.route(routes(handler));
  },
};