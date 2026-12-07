import * as migration_20261206_103644_initial from './20261206_103644_initial';
import * as migration_20261207_071453_post_event_dates from './20261207_071453_post_event_dates';
import * as migration_20261207_175738_media_fewer_sizes from './20261207_175738_media_fewer_sizes';

export const migrations = [
  {
    up: migration_20261206_103644_initial.up,
    down: migration_20261206_103644_initial.down,
    name: '20261206_103644_initial',
  },
  {
    up: migration_20261207_071453_post_event_dates.up,
    down: migration_20261207_071453_post_event_dates.down,
    name: '20261207_071453_post_event_dates',
  },
  {
    up: migration_20261207_175738_media_fewer_sizes.up,
    down: migration_20261207_175738_media_fewer_sizes.down,
    name: '20261207_175738_media_fewer_sizes'
  },
];
