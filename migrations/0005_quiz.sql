-- Квизы: состояние каждого вопроса (лестница Лейтнера) и итоги тематических квизов
CREATE TABLE quiz_state (
  user     TEXT NOT NULL,
  qid      TEXT NOT NULL,       -- хеш текста вопроса
  track    TEXT NOT NULL,
  box      INTEGER NOT NULL,    -- 0 — ошибся или новый, дальше ступени 1..5
  due_at   INTEGER NOT NULL,    -- когда снова показать
  seen     INTEGER NOT NULL,
  wrong    INTEGER NOT NULL,
  last_at  INTEGER NOT NULL,
  PRIMARY KEY (user, qid)
);

CREATE TABLE quiz_runs (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user       TEXT NOT NULL,
  track      TEXT NOT NULL,
  score      INTEGER NOT NULL,
  total      INTEGER NOT NULL,
  ms         INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX quiz_runs_user ON quiz_runs(user, track);
