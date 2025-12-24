const AuthenticationsHandler = require('./handler');
const routes = require('./routes');

module.exports = {
  name: 'authentications',
  register: async (server, { authService, usersService, tokenManager, validator }) => {
    const handler = new AuthenticationsHandler(authService, usersService, tokenManager, validator);
    server.route(routes(handler));
  },
};