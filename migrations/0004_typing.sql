-- Набор кода: одна строка = один перепечатанный файл проекта
CREATE TABLE typing (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user       TEXT NOT NULL,
  project    TEXT NOT NULL,
  file       TEXT NOT NULL,
  mode       TEXT NOT NULL,      -- copy | recall | strict
  chars      INTEGER NOT NULL,   -- сколько символов набрано верно
  ms         INTEGER NOT NULL,   -- чистое время набора
  errors     INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX typing_user ON typing(user, project);
