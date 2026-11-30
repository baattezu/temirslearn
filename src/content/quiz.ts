// Квизы: вопрос с вариантами. Файл quiz/<track>.ts, default export QuizItem[].
// a[0] — правильный ответ, остальные — правдоподобные ошибки; порядок перемешивается при показе.
// В тексте `код` в обратных кавычках; code — блок кода над вариантами («что выведет»).

export interface QuizItem {
  q: string;
  a: [string, string, ...string[]];
  why: string; // одна-две фразы: почему правильно именно это
  /** код над вариантами; `___` — пропуск, который заполняет правильный ответ */
  code?: string;
  /** схема из quiz/pics/<pic>.svg; mark — какую часть подсветить и спрятать подпись */
  pic?: string;
  mark?: string;
  topic?: string; // подтема внутри трека — подпись над вопросом
}

export interface Quiz extends QuizItem {
  id: string; // хеш текста вопроса — переставлять вопросы в файле можно
  track: string;
}

// quiz/<track>.ts или quiz/<track>/<часть>.ts — большой трек можно резать на файлы
const mods = import.meta.glob<{ default: QuizItem[] }>(["./quiz/*.ts", "./quiz/*/*.ts"], { eager: true });
const PICS = import.meta.glob<string>("./quiz/pics/*.svg", { query: "?raw", import: "default", eager: true });
export const quizPic = (name: string) => PICS[`./quiz/pics/${name}.svg`];

// FNV-1a: короткий стабильный id из текста
function hash(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

export const QUIZ: Quiz[] = Object.entries(mods).flatMap(([path, m]) => {
  const track = path.slice("./quiz/".length).split("/")[0].replace(/\.ts$/, "");
  return m.default.map((it) => ({ ...it, track, id: `${track}:${hash(it.q + (it.code ?? "") + (it.mark ?? ""))}` }));
});

export const quizByTrack = (track: string) => QUIZ.filter((q) => q.track === track);
export const QUIZ_TRACKS = [...new Set(QUIZ.map((q) => q.track))];
