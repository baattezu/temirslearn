import { ArrowRight, Check, Flame, RotateCcw, Shuffle, X, Zap } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router";
import { PageHeader } from "../../app/Layout";
import { useData } from "../../app/data";
import { GROUPS, trackById } from "../../content/catalog";
import { QUIZ, QUIZ_TRACKS, quizByTrack, quizPic, type Quiz } from "../../content/quiz";
import { api } from "../../lib/api";
import { useApi } from "../../lib/hooks";
import { Button } from "../../ui/Button";
import { cx } from "../../ui/cx";
import { TrackIcon } from "../../ui/TrackIcon";
import { quizStreak } from "./QuizLink";

// Квизы: квизтайм — бесконечный поток по всем темам, тематические — 12 вопросов с концом.
// Ошибка возвращает вопрос через несколько вопросов и завтра; верный ответ отодвигает его по лестнице.

type QState = { qid: string; track: string; box: number; due: number; seen: number; wrong: number };
type Run = { track: string; best: number; runs: number; last_at: number };
type QuizData = { state: QState[]; runs: Run[]; days: { day: string; count: number }[]; today: string };

const RUN_SIZE = 12;

function useQuiz() {
  const { data, setData, loading } = useApi<QuizData>("/quiz");
  const state = useMemo(() => new Map((data?.state ?? []).map((s) => [s.qid, s])), [data]);

  const answer = useCallback(
    (q: Quiz, correct: boolean) => {
      // сразу у себя: огонёк и счётчик не ждут сети
      setData((d) => {
        if (!d) return d;
        const prev = d.state.find((s) => s.qid === q.id);
        const box = correct ? Math.min(5, (prev?.box ?? 0) + 1) : 0;
        const next: QState = { qid: q.id, track: q.track, box, due: Date.now() + (correct ? 86_400_000 : 600_000), seen: (prev?.seen ?? 0) + 1, wrong: (prev?.wrong ?? 0) + (correct ? 0 : 1) };
        const days = [...d.days];
        const i = days.findIndex((x) => x.day === d.today);
        if (i >= 0) days[i] = { ...days[i], count: days[i].count + 1 };
        else days.push({ day: d.today, count: 1 });
        return { ...d, days, state: prev ? d.state.map((s) => (s.qid === q.id ? next : s)) : [...d.state, next] };
      });
      void api("/quiz/answer", { method: "POST", json: { qid: q.id, track: q.track, correct } }).catch(() => {});
    },
    [setData],
  );

  return { data, state, answer, loading };
}

const streakOf = quizStreak;

const plural = (n: number, one: string, few: string, many: string) =>
  n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many;

const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
function shuffle<T>(xs: T[]) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** `код` в тексте вопроса → <code>. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 1 ? (
          <code key={i} className="rounded-md bg-raised px-1.5 py-0.5 font-mono text-[0.88em] text-ink">
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function Flames({ streak, today, big }: { streak: number; today: number; big?: boolean }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 font-mono", big ? "text-[15px]" : "text-[13px]", today ? "text-amber" : "text-mute")}>
      <Flame className={cx(big ? "size-5" : "size-4", today > 0 && "fill-amber/30")} strokeWidth={2} />
      {streak}
    </span>
  );
}

// ── Код с пропуском и схемы ───────────────────────────────

/** Код; `___` — пропуск. После ответа в пропуск встаёт правильный вариант. */
function CodeBlock({ code, fill, small }: { code: string; fill: string | null; small?: boolean }) {
  const parts = code.split("___");
  return (
    <pre className={cx("mt-4 overflow-x-auto rounded-xl border border-line bg-surface px-4 py-3 font-mono leading-[1.65] text-dim", small ? "text-[12.5px]" : "text-[13px] md:text-[13.5px]")}>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 &&
            (fill === null ? (
              <span className="mx-0.5 inline-block min-w-[3.5ch] rounded-md border border-dashed border-accent/70 bg-accent/10 px-1 text-center text-accent">?</span>
            ) : (
              <span className={"rounded-md bg-ok/15 px-1 text-ok"}>{fill}</span>
            ))}
        </span>
      ))}
    </pre>
  );
}

/** Схема из quiz/pics: часть data-k={mark} подсвечена, её подпись спрятана под «?» до ответа. */
function Pic({ name, mark, revealed }: { name: string; mark?: string; revealed: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const svg = quizPic(name);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.querySelectorAll("[data-k]").forEach((el) => {
      const on = !!mark && el.getAttribute("data-k") === mark;
      el.classList.toggle("on", on);
      el.classList.toggle("rev", on && revealed);
    });
    // на телефоне схема шире экрана — прокрутить к подсвеченной части
    const on = root.querySelector<SVGGraphicsElement>(".on");
    if (on && root.scrollWidth > root.clientWidth) {
      const r = on.getBoundingClientRect();
      const box = root.getBoundingClientRect();
      root.scrollLeft += r.left + r.width / 2 - (box.left + box.width / 2);
    }
  }, [svg, mark, revealed]);
  if (!svg) return null;
  return <div ref={ref} className="qpic mt-4 overflow-x-auto rounded-xl border border-line bg-surface p-3" dangerouslySetInnerHTML={{ __html: svg }} />;
}

// ── Карточка вопроса ──────────────────────────────────────

function QuizCard({ q, onAnswer, onNext, footer }: { q: Quiz; onAnswer: (correct: boolean, chosen: string) => void; onNext: () => void; footer?: ReactNode }) {
  const options = useMemo(() => shuffle(q.a), [q]);
  const [chosen, setChosen] = useState<string | null>(null);
  const correct = chosen === q.a[0];
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const choose = useCallback(
    (opt: string) => {
      if (chosen !== null) return;
      setChosen(opt);
      const ok = opt === q.a[0];
      onAnswer(ok, opt);
      if (ok) timer.current = setTimeout(onNext, 650); // верно — сразу дальше, поток не тормозит
    },
    [chosen, q, onAnswer, onNext],
  );

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (chosen === null && n >= 1 && n <= options.length) {
        e.preventDefault();
        choose(options[n - 1]);
      } else if (chosen !== null && (e.key === "Enter" || e.key === " " || e.key === "ArrowRight")) {
        e.preventDefault();
        if (timer.current) clearTimeout(timer.current);
        onNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chosen, options, choose, onNext]);

  const track = trackById(q.track);
  const gap = !!q.code?.includes("___");

  return (
    <div className="quiz-in flex min-h-0 flex-1 flex-col">
      <div className="mb-3 flex items-center gap-2 text-[13px] text-mute">
        <TrackIcon id={q.track} className="size-3.5" />
        <span className="truncate">
          {track?.title ?? q.track}
          {q.topic && <> · {q.topic}</>}
        </span>
      </div>
      <h2 className="text-pretty text-[19px] font-medium leading-snug tracking-[-0.01em] text-ink md:text-[21px]">
        <Inline text={q.q} />
      </h2>
      {q.pic && <Pic name={q.pic} mark={q.mark} revealed={chosen !== null} />}
      {q.code && <CodeBlock code={q.code} fill={chosen !== null ? q.a[0] : null} />}

      {/* на телефоне варианты прижаты вниз, под большой палец */}
      <div className="mt-auto grid gap-2 pt-6 md:mt-6">
        {options.map((opt, i) => {
          const isRight = opt === q.a[0];
          const state = chosen === null ? "idle" : isRight ? "right" : opt === chosen ? "wrong" : "rest";
          return (
            <button
              key={opt}
              type="button"
              disabled={chosen !== null}
              onClick={() => choose(opt)}
              className={cx(
                "flex min-h-[52px] items-center gap-3 rounded-xl border px-4 py-3 text-left text-[15px] leading-snug transition active:scale-[0.99]",
                state === "idle" && "border-line bg-surface text-ink hover:border-line-strong hover:bg-raised",
                state === "right" && "border-ok/60 bg-ok/12 text-ink",
                state === "wrong" && "quiz-shake border-bad/60 bg-bad/12 text-ink",
                state === "rest" && "border-line/60 text-mute",
              )}
            >
              <span
                className={cx(
                  "grid size-6 shrink-0 place-items-center rounded-md font-mono text-[12px]",
                  state === "right" ? "bg-ok text-bg" : state === "wrong" ? "bg-bad text-bg" : "bg-raised text-mute",
                )}
              >
                {state === "right" ? <Check className="size-3.5" strokeWidth={3} /> : state === "wrong" ? <X className="size-3.5" strokeWidth={3} /> : i + 1}
              </span>
              <span className={cx("min-w-0 flex-1", gap && !/[а-яё]/i.test(opt) && "font-mono text-[14px]")}>
                {gap && !/[а-яё]/i.test(opt) ? opt : <Inline text={opt} />}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 min-h-[88px]">
        {chosen !== null && !correct && (
          <div className="quiz-in">
            <p className="text-[14px] leading-relaxed text-dim">
              <Inline text={q.why} />
            </p>
            <Button variant="primary" className="mt-3 w-full md:w-auto" icon={<ArrowRight className="size-4" />} onClick={onNext}>
              Дальше <span className="ml-1 hidden font-mono text-[12px] opacity-60 md:inline">Enter</span>
            </Button>
          </div>
        )}
        {chosen === null && footer}
      </div>
    </div>
  );
}

function SessionBar({ back, streak, todayCount, right, left }: { back: string; streak: number; todayCount: number; right?: ReactNode; left?: ReactNode }) {
  return (
    <div className="flex h-14 items-center gap-3 border-b border-line px-4 md:px-6">
      <Link to={back} aria-label="Закончить" className="-ml-1.5 grid size-9 place-items-center rounded-lg text-dim hover:bg-raised hover:text-ink">
        <X className="size-5" />
      </Link>
      <div className="min-w-0 flex-1">{left}</div>
      {right}
      <span className="flex items-center gap-3 text-[13px] text-mute">
        <span className="hidden sm:inline">сегодня {todayCount}</span>
        <Flames streak={streak} today={todayCount} />
      </span>
    </div>
  );
}

// ── Квизтайм ──────────────────────────────────────────────

export function QuizDaily() {
  const { data, state, answer } = useQuiz();
  const { progress } = useData();
  const [q, setQ] = useState<Quiz | null>(null);
  const [n, setN] = useState(0);
  const [score, setScore] = useState({ ok: 0, bad: 0 });
  const recent = useRef<string[]>([]);
  const again = useRef<{ id: string; at: number }[]>([]); // ошибки — переспросить через пару вопросов
  const stateRef = useRef(state);
  stateRef.current = state;

  // треки, где начаты уроки, — их вопросы чаще
  const studied = useMemo(() => new Set(Object.entries(progress).filter(([, p]) => p.status !== "todo").map(([id]) => id.split("/")[0])), [progress]);

  const next = useCallback(
    (count: number) => {
      const st = stateRef.current;
      const back = again.current.find((x) => x.at <= count);
      if (back) {
        again.current = again.current.filter((x) => x !== back);
        const bq = QUIZ.find((x) => x.id === back.id);
        if (bq) return setQ(bq);
      }
      const now = Date.now();
      const lastTrack = recent.current.at(-1)?.split(":")[0];
      const pool0 = QUIZ.filter((x) => !recent.current.includes(x.id));
      const due = pool0.filter((x) => st.get(x.id) && st.get(x.id)!.due <= now);
      const fresh = pool0.filter((x) => !st.get(x.id));
      const freshMine = fresh.filter((x) => studied.has(x.track));
      const r = Math.random();
      const order = r < 0.4 ? [due, freshMine, fresh, pool0] : r < 0.75 ? [freshMine, fresh, due, pool0] : [fresh, due, freshMine, pool0];
      let pool = order.find((p) => p.length) ?? QUIZ;
      // темы вперемешку: не два вопроса подряд из одного трека, если есть выбор
      const other = pool.filter((x) => x.track !== lastTrack);
      if (other.length) pool = other;
      setQ(pick(pool));
    },
    [studied],
  );

  // /quiz/daily?q=<id> — начать с конкретного вопроса (ссылка из урока, проверка схемы)
  const [params] = useSearchParams();
  useEffect(() => {
    if (!data || q) return;
    const first = QUIZ.find((x) => x.id === params.get("q"));
    if (first) setQ(first);
    else next(0);
  }, [data, q, next, params]);

  if (!data || !q) return <div className="p-10 text-mute">Загружаю вопросы…</div>;

  const todayCount = data.days.find((d) => d.day === data.today)?.count ?? 0;
  const streak = streakOf(data.days, data.today);

  return (
    <div className="flex min-h-dvh flex-col">
      <SessionBar
        back="/quiz"
        streak={streak}
        todayCount={todayCount}
        left={<span className="text-[14px] font-medium text-ink">Квизтайм</span>}
        right={
          <span className="font-mono text-[13px]">
            <span className="text-ok">{score.ok}</span> <span className="text-mute">/</span> <span className="text-bad">{score.bad}</span>
          </span>
        }
      />
      <div className="mx-auto flex w-full max-w-[680px] flex-1 flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 md:pt-12">
        <QuizCard
          key={`${q.id}-${n}`}
          q={q}
          onAnswer={(ok) => {
            answer(q, ok);
            setScore((s) => (ok ? { ...s, ok: s.ok + 1 } : { ...s, bad: s.bad + 1 }));
            if (!ok) again.current.push({ id: q.id, at: n + 5 });
            recent.current = [...recent.current, q.id].slice(-40);
          }}
          onNext={() => {
            setN(n + 1);
            next(n + 1);
          }}
          footer={todayCount === 0 ? <p className="text-[13px] text-mute">Один ответ — и огонёк на сегодня горит.</p> : null}
        />
      </div>
    </div>
  );
}

// ── Тематический квиз ─────────────────────────────────────

type Miss = { q: Quiz; chosen: string };

export function QuizTopic() {
  const { trackId = "" } = useParams();
  const { data, state, answer } = useQuiz();
  const all = useMemo(() => quizByTrack(trackId), [trackId]);
  const [run, setRun] = useState<{ qs: Quiz[]; i: number; ok: number; misses: Miss[]; startedAt: number; practice: boolean } | null>(null);

  const start = useCallback(
    (only?: Quiz[]) => {
      const now = Date.now();
      // сначала ошибки и пора повторить, потом новые, потом остальное
      const rank = (x: Quiz) => {
        const s = state.get(x.id);
        if (!s) return 1;
        if (s.box === 0 || s.due <= now) return 0;
        return 2;
      };
      const qs = only ?? shuffle(all).sort((a, b) => rank(a) - rank(b)).slice(0, RUN_SIZE);
      setRun({ qs: shuffle(qs), i: 0, ok: 0, misses: [], startedAt: now, practice: !!only });
    },
    [all, state],
  );

  useEffect(() => {
    if (data && !run && all.length) start();
  }, [data, run, all, start]);

  if (!all.length) return <Navigate to="/quiz" replace />;
  if (!data || !run) return <div className="p-10 text-mute">Загружаю вопросы…</div>;

  const track = trackById(trackId);
  const todayCount = data.days.find((d) => d.day === data.today)?.count ?? 0;
  const streak = streakOf(data.days, data.today);
  const finished = run.i >= run.qs.length;
  const q = run.qs[run.i];

  return (
    <div className="flex min-h-dvh flex-col">
      <SessionBar
        back="/quiz"
        streak={streak}
        todayCount={todayCount}
        left={
          <div className="flex items-center gap-3">
            <span className="hidden truncate text-[14px] font-medium text-ink sm:inline">{track?.title}</span>
            <span className="relative h-1.5 w-full max-w-[220px] flex-1 overflow-hidden rounded-full bg-line">
              <span className="absolute inset-y-0 left-0 rounded-full bg-accent transition-[width] duration-300" style={{ width: `${(run.i / run.qs.length) * 100}%` }} />
            </span>
            <span className="font-mono text-[12.5px] text-mute">
              {Math.min(run.i + 1, run.qs.length)}/{run.qs.length}
            </span>
          </div>
        }
      />
      <div className="mx-auto flex w-full max-w-[680px] flex-1 flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 md:pt-12">
        {finished ? (
          <RunResult
            trackId={trackId}
            run={run}
            onAgain={() => start()}
            onMisses={() => start(run.misses.map((m) => m.q))}
          />
        ) : (
          <QuizCard
            key={`${q.id}-${run.i}`}
            q={q}
            onAnswer={(ok, chosen) => {
              answer(q, ok);
              setRun((r) => r && { ...r, ok: r.ok + (ok ? 1 : 0), misses: ok ? r.misses : [...r.misses, { q, chosen }] });
            }}
            onNext={() =>
              setRun((r) => {
                if (!r) return r;
                const i = r.i + 1;
                if (i >= r.qs.length && !r.practice)
                  void api("/quiz/run", { method: "POST", json: { track: trackId, score: r.ok, total: r.qs.length, ms: Date.now() - r.startedAt } }).catch(() => {});
                return { ...r, i };
              })
            }
          />
        )}
      </div>
    </div>
  );
}

function RunResult({ trackId, run, onAgain, onMisses }: { trackId: string; run: { qs: Quiz[]; ok: number; misses: Miss[]; startedAt: number; practice: boolean }; onAgain: () => void; onMisses: () => void }) {
  const [ms] = useState(() => Date.now() - run.startedAt);
  const pct = Math.round((run.ok / run.qs.length) * 100);
  const tone = pct >= 85 ? "text-ok" : pct >= 60 ? "text-medium" : "text-bad";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (run.misses.length) onMisses();
        else onAgain();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [run.misses.length, onAgain, onMisses]);

  return (
    <div className="quiz-in">
      <div className="flex items-baseline gap-3">
        <span className={cx("font-mono text-[44px] font-semibold leading-none", tone)}>
          {run.ok}/{run.qs.length}
        </span>
        <span className="text-[14px] text-mute">
          {pct}% · {Math.round(ms / 1000)} с{run.practice && " · разбор ошибок"}
        </span>
      </div>
      <p className="mt-2 text-[14.5px] text-dim">
        {run.misses.length === 0 ? "Без единой ошибки." : `Ошибки вернутся в квизтайм через несколько вопросов и завтра.`}
      </p>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        {run.misses.length > 0 && (
          <Button variant="primary" icon={<RotateCcw className="size-4" />} onClick={onMisses}>
            Ошибки заново · {run.misses.length}
          </Button>
        )}
        <Button variant={run.misses.length ? "secondary" : "primary"} icon={<Shuffle className="size-4" />} onClick={onAgain}>
          Новые {RUN_SIZE} вопросов
        </Button>
        <Link to="/quiz/daily" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm text-dim hover:bg-raised hover:text-ink">
          <Zap className="size-4" /> Квизтайм
        </Link>
      </div>

      {run.misses.length > 0 && (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {run.misses.map(({ q, chosen }) => (
            <li key={q.id} className="py-4">
              <div className="text-[15px] font-medium leading-snug text-ink">
                <Inline text={q.q} />
              </div>
              {q.pic && <Pic name={q.pic} mark={q.mark} revealed />}
              {q.code && <CodeBlock code={q.code} fill={q.code.includes("___") ? q.a[0] : null} small />}
              <div className="mt-2 grid gap-1 text-[14px]">
                <span className="flex gap-2 text-mute line-through decoration-bad/60">
                  <X className="mt-0.5 size-4 shrink-0 text-bad" /> <Inline text={chosen} />
                </span>
                <span className="flex gap-2 text-ink">
                  <Check className="mt-0.5 size-4 shrink-0 text-ok" /> <Inline text={q.a[0]} />
                </span>
              </div>
              <p className="mt-2 text-[13.5px] leading-relaxed text-dim">
                <Inline text={q.why} />
              </p>
            </li>
          ))}
        </ul>
      )}
      <Link to={`/t/${trackId}`} className="mt-6 inline-block text-[13px] text-mute hover:text-ink">
        Уроки трека →
      </Link>
    </div>
  );
}

// ── Хаб ───────────────────────────────────────────────────

export function QuizHub() {
  const { data, state, loading } = useQuiz();
  const today = data?.today ?? new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10);
  const days = data?.days ?? [];
  const todayCount = days.find((d) => d.day === today)?.count ?? 0;
  const streak = streakOf(days, today);
  const now = Date.now();
  const due = (data?.state ?? []).filter((s) => s.due <= now).length;
  const seenTotal = data?.state.length ?? 0;
  const runs = new Map((data?.runs ?? []).map((r) => [r.track, r]));

  // последние 14 дней
  const strip = useMemo(() => {
    const map = new Map(days.map((d) => [d.day, d.count]));
    const out: { day: string; count: number }[] = [];
    const d = new Date(today + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() - 13);
    for (let i = 0; i < 14; i++) {
      const k = d.toISOString().slice(0, 10);
      out.push({ day: k, count: map.get(k) ?? 0 });
      d.setUTCDate(d.getUTCDate() + 1);
    }
    return out;
  }, [days, today]);

  const groups = GROUPS.map((g) => ({ ...g, tracks: g.tracks.filter((t) => QUIZ_TRACKS.includes(t)) })).filter((g) => g.tracks.length);

  return (
    <div className="pb-16">
      <PageHeader title="Квизы" back="/practice" />
      <div className="grid grid-cols-1 gap-10 px-5 pt-2 md:px-10 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)] xl:gap-12">
        <section className="min-w-0">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[19px] font-semibold tracking-[-0.01em] text-ink">Квизтайм</h2>
              <Flames streak={streak} today={todayCount} big />
            </div>
            <p className="mt-1 text-[13.5px] text-mute">
              Поток вопросов по всем темам без конца. Один ответ в день держит серию: {streak} {plural(streak, "день", "дня", "дней")} подряд.
            </p>

            <div className="mt-4 flex items-end gap-1" aria-label="Последние 14 дней">
              {strip.map((d) => (
                <span
                  key={d.day}
                  title={`${d.day}: ${d.count}`}
                  className={cx(
                    "h-7 flex-1 rounded-md",
                    d.count === 0 ? "bg-line/70" : d.count < 10 ? "bg-amber/35" : d.count < 30 ? "bg-amber/65" : "bg-amber",
                    d.day === today && "ring-1 ring-ink/40 ring-offset-2 ring-offset-surface",
                  )}
                />
              ))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-[12.5px] text-mute">
              <span>
                <span className="block font-mono text-[17px] text-ink">{todayCount}</span>сегодня
              </span>
              <span>
                <span className="block font-mono text-[17px] text-ink">{due}</span>пора повторить
              </span>
              <span>
                <span className="block font-mono text-[17px] text-ink">
                  {seenTotal}
                  <span className="text-mute">/{QUIZ.length}</span>
                </span>
                встречено
              </span>
            </div>

            <Link
              to="/quiz/daily"
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink text-[15px] font-semibold text-bg transition hover:bg-dim active:scale-[0.97]"
            >
              <Zap className="size-4" /> {todayCount ? "Продолжить" : "Начать квизтайм"}
            </Link>
            <p className="mt-3 text-[12.5px] text-mute">Клавиши 1–4 — ответ, Enter — дальше. Верный ответ пролистывается сам.</p>
          </div>
        </section>

        <section className="min-w-0">
          <h2 className="mb-1 text-[17px] font-semibold tracking-[-0.01em] text-ink">По темам</h2>
          <p className="mb-4 text-[13.5px] text-mute">
            {RUN_SIZE} вопросов с концом и разбором. Сначала попадаются ошибки и забытое.
          </p>
          {loading && !data ? (
            <div className="h-40 rounded-2xl bg-surface" />
          ) : (
            <div className="grid grid-cols-1 gap-7">
              {groups.map((g) => (
                <div key={g.id}>
                  <h3 className="mb-2 text-[13px] text-mute">{g.title}</h3>
                  <div className="divide-y divide-line/60 border-y border-line/60">
                    {g.tracks.map((tid) => {
                      const t = trackById(tid);
                      const qs = quizByTrack(tid);
                      const seen = qs.filter((x) => state.has(x.id)).length;
                      const r = runs.get(tid);
                      const best = r ? Math.round(r.best * 100) : null;
                      return (
                        <Link key={tid} to={`/quiz/${tid}`} className="group flex items-center gap-3 px-1 py-3 hover:bg-raised/50">
                          <TrackIcon id={tid} className="size-4 shrink-0" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[14.5px] text-ink">{t?.title ?? tid}</span>
                            <span className="mt-1 block h-1 w-full max-w-[200px] overflow-hidden rounded-full bg-line">
                              <span className="block h-full rounded-full bg-accent/70" style={{ width: `${(seen / qs.length) * 100}%` }} />
                            </span>
                          </span>
                          <span className="shrink-0 font-mono text-[12.5px] text-mute">
                            {seen}/{qs.length}
                          </span>
                          <span className={cx("w-11 shrink-0 text-right font-mono text-[13px]", best == null ? "text-mute/60" : best >= 85 ? "text-ok" : best >= 60 ? "text-medium" : "text-bad")}>
                            {best == null ? "—" : `${best}%`}
                          </span>
                          <ArrowRight className="size-4 shrink-0 text-mute transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
