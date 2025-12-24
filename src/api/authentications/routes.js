const routes = (handler) => [
  { method: 'POST', path: '/authentications', handler: (r, h) => handler.postAuthHandler(r, h) },
  { method: 'PUT', path: '/authentications', handler: (r, h) => handler.putAuthHandler(r, h) },
  { method: 'DELETE', path: '/authentications', handler: (r, h) => handler.deleteAuthHandler(r, h) },
];

module.exports = routes;