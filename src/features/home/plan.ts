import type { useData } from "../../app/data";
import { LESSONS, lessonById, type Lesson } from "../../content/catalog";
import { PROFESSIONS, SEGMENTS, professionById, type Profession } from "../../content/roadmaps";
import { dueLessons } from "../../lib/mastery";
import { PROBLEMS, type Problem } from "../../problems";

// План на сегодня собирается из данных человека — никаких выдуманных шагов.
// 1) повторить то, что тускнеет; 2) следующий урок; 3) задача к теме; 4) устный зачёт по свежей теме.

type Data = ReturnType<typeof useData>;

export interface PlanItem {
  id: string;
  kind: "review" | "lesson" | "problem" | "exam";
  title: string;
  sub: string;
  to: string;
  minutes: number;
  done: boolean;
}

/** Начало сегодняшнего дня по Астане (UTC+5). */
export function dayStart(now = Date.now()) {
  const shifted = new Date(now + 5 * 3600_000);
  shifted.setUTCHours(0, 0, 0, 0);
  return shifted.getTime() - 5 * 3600_000;
}

const isDone = (data: Data, id: string) => data.progress[id]?.status === "done" || !!data.reviews[id];

function profession(primaryId: string): Profession {
  return professionById(primaryId) ?? PROFESSIONS[0];
}

/** Первый готовый непройденный урок по этапам профессии. */
export function nextLesson(data: Data, primaryId: string): Lesson | undefined {
  const doing = Object.entries(data.progress)
    .filter(([id, v]) => v.status === "doing" && !data.reviews[id])
    .sort((a, b) => b[1].at - a[1].at)
    .map(([id]) => lessonById(id))
    .find((l) => l?.ready);
  if (doing) return doing;
  for (const st of profession(primaryId).stages)
    for (const seg of st.segments)
      for (const id of SEGMENTS[seg].lessons) {
        const l = lessonById(id);
        if (l?.ready && !isDone(data, id)) return l;
      }
  return LESSONS.find((l) => l.ready && !isDone(data, l.id));
}

const DIFF = { easy: 0, medium: 1, hard: 2 } as const;

/** Задача по теме того, что человек сейчас учит. */
export function suggestProblem(data: Data, primaryId = readPrimary()): { problem: Problem; reason: string } | null {
  const recent = Object.entries(data.progress)
    .sort((a, b) => b[1].at - a[1].at)
    .map(([id]) => id);
  const next = nextLesson(data, primaryId);
  const anchors = [...recent.slice(0, 5), ...(next ? [next.id] : [])];
  for (const lid of anchors) {
    const seg = Object.values(SEGMENTS).find((s) => s.lessons.includes(lid) && s.problems?.length);
    if (!seg) continue;
    const cands = (seg.problems ?? [])
      .map((pid) => PROBLEMS.find((p) => p.id === pid))
      .filter((p): p is Problem => !!p && !data.submissions[p.id]?.solved)
      .sort((a, b) => DIFF[a.difficulty] - DIFF[b.difficulty]);
    if (cands[0]) return { problem: cands[0], reason: `Закрепляет «${lessonById(lid)?.title ?? seg.title}».` };
  }
  const fallback = PROBLEMS.filter((p) => p.lists?.includes("blind75") && !data.submissions[p.id]?.solved).sort(
    (a, b) => DIFF[a.difficulty] - DIFF[b.difficulty],
  )[0];
  return fallback ? { problem: fallback, reason: "Следующая из Blind 75 — самого известного списка задач с собесов." } : null;
}

function readPrimary() {
  try {
    return JSON.parse(localStorage.getItem("tl.profession") ?? '"backend-java"') as string;
  } catch {
    return "backend-java";
  }
}

export function buildPlan(data: Data, primaryId: string, now = Date.now()): PlanItem[] {
  const start = dayStart(now);
  const items: PlanItem[] = [];

  // 1. Повторение
  const due = dueLessons(data, now);
  const reviewedToday = Object.values(data.reviews).filter((r) => r.last >= start && r.total > 1).length;
  if (due.length) {
    const names = due.slice(0, 2).map((d) => d.lesson.title).join(", ");
    items.push({
      id: "review",
      kind: "review",
      title: `Повторить ${due.length} ${due.length === 1 ? "тему" : due.length < 5 ? "темы" : "тем"}`,
      sub: names + (due.length > 2 ? " и другие" : ""),
      to: "/review",
      minutes: Math.min(20, due.length * 3),
      done: false,
    });
  } else if (reviewedToday) {
    items.push({ id: "review", kind: "review", title: "Повторение на сегодня сделано", sub: `${reviewedToday} ${reviewedToday === 1 ? "тема" : "темы"} освежены`, to: "/review", minutes: 0, done: true });
  }

  // 2. Урок
  const finishedToday = Object.entries(data.progress)
    .filter(([, v]) => v.status === "done" && v.at >= start)
    .map(([id]) => lessonById(id))
    .filter((l): l is Lesson => !!l);
  const next = nextLesson(data, primaryId);
  if (finishedToday.length) {
    items.push({ id: "lesson-done", kind: "lesson", title: `Урок «${finishedToday[0].title}»`, sub: "пройден сегодня", to: `/l/${finishedToday[0].id}`, minutes: 0, done: true });
  }
  if (next) {
    const started = data.progress[next.id]?.status === "doing";
    items.push({
      id: "lesson",
      kind: "lesson",
      title: (started ? "Дочитать: " : "") + next.title,
      sub: next.summary,
      to: `/l/${next.id}`,
      minutes: next.minutes,
      done: false,
    });
  }

  // 3. Задача к теме
  const solvedToday = PROBLEMS.find((p) => data.submissions[p.id]?.solved && data.submissions[p.id].lastAt >= start);
  const sug = suggestProblem(data, primaryId);
  if (solvedToday) items.push({ id: "problem-done", kind: "problem", title: `Задача «${solvedToday.title}»`, sub: "решена сегодня", to: `/problems/${solvedToday.id}`, minutes: 0, done: true });
  else if (sug) items.push({ id: "problem", kind: "problem", title: sug.problem.title, sub: sug.reason, to: `/problems/${sug.problem.id}`, minutes: sug.problem.difficulty === "easy" ? 15 : 30, done: false });

  // 4. Устный зачёт по свежей теме, которую ещё не объяснял
  const week = now - 7 * 86_400_000;
  const examCand = Object.entries(data.reviews)
    .filter(([id, r]) => r.last >= week && (data.topicScores[id] ?? 0) < 70 && lessonById(id)?.ready)
    .sort((a, b) => b[1].last - a[1].last)[0];
  if (examCand) {
    const l = lessonById(examCand[0])!;
    items.push({ id: "exam", kind: "exam", title: `Объяснить вслух: ${l.title}`, sub: "Устный зачёт, 3 вопроса — проверка, что понял, а не запомнил", to: `/l/${l.id}#exam`, minutes: 8, done: false });
  }

  return items.slice(0, 5);
}
