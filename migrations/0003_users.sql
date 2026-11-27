-- Несколько учёток: у каждой строки есть владелец. Всё, что было до этого, — temir.

CREATE TABLE users (
  name       TEXT PRIMARY KEY,
  pass_hash  TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

-- таблицы с ключом по уроку/дню/ключу пересоздаём с составным ключом
CREATE TABLE progress2 (
  user       TEXT NOT NULL,
  lesson_id  TEXT NOT NULL,
  status     TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user, lesson_id)
);
INSERT INTO progress2 SELECT 'temir', lesson_id, status, updated_at FROM progress;
DROP TABLE progress;
ALTER TABLE progress2 RENAME TO progress;

CREATE TABLE reviews2 (
  user      TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  reps      INTEGER NOT NULL,
  total     INTEGER NOT NULL,
  last_at   INTEGER NOT NULL,
  lapses    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user, lesson_id)
);
INSERT INTO reviews2 SELECT 'temir', lesson_id, reps, total, last_at, lapses FROM reviews;
DROP TABLE reviews;
ALTER TABLE reviews2 RENAME TO reviews;

CREATE TABLE settings2 (
  user  TEXT NOT NULL,
  key   TEXT NOT NULL,
  value TEXT NOT NULL,
  PRIMARY KEY (user, key)
);
INSERT INTO settings2 SELECT 'temir', key, value FROM settings;
DROP TABLE settings;
ALTER TABLE settings2 RENAME TO settings;

CREATE TABLE activity2 (
  user  TEXT NOT NULL,
  day   TEXT NOT NULL,
  kind  TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (user, day, kind)
);
INSERT INTO activity2 SELECT 'temir', day, kind, count FROM activity;
DROP TABLE activity;
ALTER TABLE activity2 RENAME TO activity;

-- остальным — колонка владельца
ALTER TABLE notes ADD COLUMN user TEXT NOT NULL DEFAULT 'temir';
ALTER TABLE highlights ADD COLUMN user TEXT NOT NULL DEFAULT 'temir';
ALTER TABLE submissions ADD COLUMN user TEXT NOT NULL DEFAULT 'temir';
ALTER TABLE practice ADD COLUMN user TEXT NOT NULL DEFAULT 'temir';
ALTER TABLE interviews ADD COLUMN user TEXT NOT NULL DEFAULT 'temir';

CREATE INDEX notes_user ON notes(user, updated_at DESC);
CREATE INDEX highlights_user ON highlights(user, lesson_id);
CREATE INDEX submissions_user ON submissions(user, problem_id);
CREATE INDEX practice_user ON practice(user, gen);
CREATE INDEX interviews_user ON interviews(user, created_at DESC);
