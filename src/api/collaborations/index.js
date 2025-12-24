const CollaborationsHandler = require('./handler');
const routes = require('./routes');

module.exports = {
  name: 'collaborations',
  register: async (server, { collaborationsService, playlistsService, usersService, validator }) => {
    const handler = new CollaborationsHandler(collaborationsService, playlistsService, usersService, validator);
    server.route(routes(handler));
  },
};