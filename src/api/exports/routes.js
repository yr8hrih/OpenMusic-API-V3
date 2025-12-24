const routes = (handler) => [
  {
    method: 'POST',
    path: '/export/playlists/{playlistId}',
    handler: handler.postExportPlaylistHandler,
    options: { auth: 'openmusic_jwt' }, // atau tanpa auth jika publik
  },
];

module.exports = routes;