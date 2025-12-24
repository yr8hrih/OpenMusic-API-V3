const ClientError = require('../../exception/ClientError');

class PlaylistActivitiesHandler {
  constructor(activitiesService, playlistsService) {
    this._activitiesService = activitiesService;
    this._playlistsService = playlistsService;

    this.getPlaylistActivitiesHandler = this.getPlaylistActivitiesHandler.bind(this);
  }

  async getPlaylistActivitiesHandler(request, h) {
    const { id: playlistId } = request.params;
    const { id: userId } = request.auth.credentials;

    try {
      // verify access (owner or collaborator)
      await this._playlistsService.verifyPlaylistAccess(playlistId, userId);

      const rawActivities = await this._activitiesService.getActivities(playlistId);

      // normalize time to ISO string (Postgres may return Date objects)
      const activities = rawActivities.map((a) => ({
        username: a.username,
        title: a.title,
        action: a.action,
        time: a.time instanceof Date ? a.time.toISOString() : a.time,
      }));

      return {
        status: 'success',
        data: {
          playlistId,
          activities,
        },
      };
    } catch (error) {
      // ClientError (validation, etc.)
      if (error instanceof ClientError) {
        return h.response({ status: 'fail', message: error.message }).code(error.statusCode);
      }

      // Domain/service errors mapping
      if (error.message === 'PLAYLIST_NOT_FOUND') {
        return h.response({ status: 'fail', message: 'Playlist tidak ditemukan' }).code(404);
      }

      if (error.message === 'FORBIDDEN') {
        return h.response({ status: 'fail', message: 'Anda tidak berhak mengakses resource ini' }).code(403);
      }

      // Unknown server error -> let global onPreResponse handle it
      throw error;
    }
  }
}

module.exports = PlaylistActivitiesHandler;