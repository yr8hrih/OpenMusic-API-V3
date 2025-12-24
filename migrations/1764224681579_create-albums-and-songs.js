exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createTable('albums', {
    id: { type: 'VARCHAR(50)', primaryKey: true },
    name: { type: 'VARCHAR(255)', notNull: true },
    year: { type: 'INT', notNull: true }
  });

  pgm.createTable('songs', {
    id: { type: 'VARCHAR(50)', primaryKey: true },
    title: { type: 'VARCHAR(255)', notNull: true },
    year: { type: 'INT', notNull: true },
    performer: { type: 'VARCHAR(255)', notNull: true },
    genre: { type: 'VARCHAR(100)' },
    duration: { type: 'INT' },
    "album_id": { type: 'VARCHAR(50)', references: 'albums(id)', onDelete: 'SET NULL' }
  });
};

exports.down = (pgm) => {
  pgm.dropTable('songs');
  pgm.dropTable('albums');
};