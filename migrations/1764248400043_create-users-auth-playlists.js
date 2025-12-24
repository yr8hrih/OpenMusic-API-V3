exports.shorthands = undefined;

exports.up = (pgm) => {
  // users
  pgm.createTable('users', {
    id: { type: 'VARCHAR(50)', primaryKey: true },        // PK
    username: { type: 'VARCHAR(50)', notNull: true, unique: true },
    password: { type: 'TEXT', notNull: true },
    fullname: { type: 'TEXT', notNull: true },
  });

  // authentications (refresh tokens, HANYA token, TIDAK ADA id)
  pgm.createTable('authentications', {
  id: { type: 'VARCHAR(50)', primaryKey: true },
  token: { type: 'TEXT', notNull: true },
});

  // playlists
  pgm.createTable('playlists', {
    id: { type: 'VARCHAR(50)', primaryKey: true },        // PK
    name: { type: 'TEXT', notNull: true },
    owner: { type: 'VARCHAR(50)', notNull: true, references: 'users(id)', onDelete: 'CASCADE' },
  });

  // playlist_songs
  pgm.createTable('playlist_songs', {
    id: { type: 'VARCHAR(50)', primaryKey: true },        // PK
    playlist_id: { type: 'VARCHAR(50)', notNull: true, references: 'playlists(id)', onDelete: 'CASCADE' },
    song_id: { type: 'VARCHAR(50)', notNull: true, references: 'songs(id)', onDelete: 'CASCADE' },
  });

  // collaborations
  pgm.createTable('collaborations', {
    id: { type: 'VARCHAR(50)', primaryKey: true },        // PK
    playlist_id: { type: 'VARCHAR(50)', notNull: true, references: 'playlists(id)', onDelete: 'CASCADE' },
    user_id: { type: 'VARCHAR(50)', notNull: true, references: 'users(id)', onDelete: 'CASCADE' },
  });

  // playlist_song_activities
  pgm.createTable('playlist_song_activities', {
    id: { type: 'VARCHAR(50)', primaryKey: true },        // PK
    playlist_id: { type: 'VARCHAR(50)', notNull: true, references: 'playlists(id)', onDelete: 'CASCADE' },
    song_id: { type: 'VARCHAR(50)', notNull: true, references: 'songs(id)', onDelete: 'CASCADE' },
    user_id: { type: 'VARCHAR(50)', notNull: true, references: 'users(id)', onDelete: 'CASCADE' },
    action: { type: 'VARCHAR(10)', notNull: true },
    time: { type: 'TIMESTAMP', notNull: true, default: pgm.func('current_timestamp') },
  });

  // user_album_likes (opsional, jika ada fitur like album)
  pgm.createTable('user_album_likes', {
    id: { type: 'VARCHAR(50)', primaryKey: true },        // PK
    user_id: { type: 'VARCHAR(50)', notNull: true, references: 'users(id)', onDelete: 'CASCADE' },
    album_id: { type: 'VARCHAR(50)', notNull: true, references: 'albums(id)', onDelete: 'CASCADE' },
  });
};

exports.down = (pgm) => {
  pgm.dropTable('user_album_likes');
  pgm.dropTable('playlist_song_activities');
  pgm.dropTable('collaborations');
  pgm.dropTable('playlist_songs');
  pgm.dropTable('playlists');
  pgm.dropTable('authentications');
  pgm.dropTable('users');
};