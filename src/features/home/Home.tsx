import { QuizTimeLink } from "../quiz/QuizLink";
import { ArrowRight, Check, Code2, Flame, Mic, Repeat, Settings, BookOpen } from "lucide-react";
import { useMemo } from "react";
import { Link, useNavigate } from "react-router";
import { PageHeader } from "../../app/Layout";
import { useData } from "../../app/data";
import { LESSONS, lessonById, trackById } from "../../content/catalog";
import { PROFESSIONS, SEGMENTS, professionById, professionLessons } from "../../content/roadmaps";
import { useApi } from "../../lib/hooks";
import { dueLessons, indexOf } from "../../lib/mastery";
import { ReviewSession } from "../review/ReviewPage";
import { cx } from "../../ui/cx";
import { usePrimaryProfession } from "../roadmap/Roadmap";
import { buildPlan, type PlanItem } from "./plan";

// «Сегодня»: один план из данных человека. Новичку — три шага, с чего начать.
// Hallmark · genre: modern-minimal · macrostructure: Workbench · design-system: design.md · designed-as-app

export function Home() {
  const data = useData();
  const { data: activity } = useApi<{ day: string; count: number }[]>("/activity");
  const [primaryId] = usePrimaryProfession();
  const isNew = !Object.keys(data.progress).length && !Object.keys(data.reviews).length;

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow={dateLine()}
        title={greeting()}
        actions={
          <Link to="/settings" aria-label="Настройки" className="flex size-10 items-center justify-center rounded-xl text-mute hover:bg-raised hover:text-ink md:hidden">
            <Settings className="size-5" />
          </Link>
        }
      >
        {!isNew && <DailyGoal days={activity ?? []} goal={data.settings.dailyGoal ?? 3} />}
      </PageHeader>

      {isNew ? (
        <div className="max-w-3xl px-5 pt-6 md:px-10">
          <StartHere />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-12 px-5 pt-6 md:px-10 xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-10">
          <div className="grid min-w-0 max-w-3xl grid-cols-1 gap-12">
            <TodayPlan primaryId={primaryId} />
            <QuizTimeLink className="-mt-6" />
            <section className="xl:hidden">
              <ReviewHead />
              <ReviewSession compact />
            </section>
            <PathSummary primaryId={primaryId} />
            <section>
              <h2 className="mb-3 text-[15px] font-semibold text-ink">Активность</h2>
              <Heatmap days={activity ?? []} />
            </section>
          </div>
          <aside className="hidden xl:block">
            <div className="sticky top-6">
              <ReviewHead />
              <ReviewSession compact />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function ReviewHead() {
  const data = useData();
  const due = useMemo(() => dueLessons(data).length, [data]);
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-[15px] font-semibold text-ink">Повторение{due > 0 && <span className="ml-2 font-mono text-[12.5px] font-normal text-amber">{due}</span>}</h2>
      <Link to="/review" className="text-[13px] text-dim hover:text-ink">
        все темы
      </Link>
    </div>
  );
}

// ── Новичок ──────────────────────────────────────────────

function StartHere() {
  const [primaryId, setPrimary] = usePrimaryProfession();
  const navigate = useNavigate();
  const first = lessonById("intro/history");
  return (
    <section>
      <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">С чего начать</h2>
      <p className="mt-1 max-w-xl text-[15px] leading-relaxed text-dim">
        Здесь больше 150 уроков и 200 задач, но проходить их подряд не нужно. Выбери цель — и каждый день здесь будет короткий план: что повторить, какой урок дальше, какую задачу решить.
      </p>
      <ol className="mt-6 grid gap-6">
        <li className="grid grid-cols-[28px_1fr] gap-3">
          <span className="flex size-7 items-center justify-center rounded-full border border-ink font-mono text-[12px] text-ink">1</span>
          <div className="min-w-0">
            <div className="font-medium text-ink">Кем хочешь стать</div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {PROFESSIONS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPrimary(p.id)}
                  className={cx(
                    "h-9 rounded-full border px-3.5 text-[13.5px] transition-colors",
                    primaryId === p.id ? "border-ink bg-ink text-bg" : "border-line text-dim hover:border-line-strong hover:text-ink",
                  )}
                >
                  {p.title}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[13px] text-mute">{professionById(primaryId)?.blurb} Поменять можно в любой момент.</p>
          </div>
        </li>
        <li className="grid grid-cols-[28px_1fr] gap-3">
          <span className="flex size-7 items-center justify-center rounded-full border border-line-strong font-mono text-[12px] text-dim">2</span>
          <div className="min-w-0">
            <div className="font-medium text-ink">Первый урок — общий для всех профессий</div>
            <p className="mt-1 text-[14px] leading-relaxed text-mute">
              «{first?.title}»: как за двести лет люди пришли к программам. Дальше путь пойдёт по твоей профессии.
            </p>
            <button
              type="button"
              onClick={() => navigate("/l/intro/history")}
              className="mt-3 inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-5 text-[15px] font-semibold text-bg transition-colors hover:bg-dim"
            >
              Начать первый урок <ArrowRight className="size-4" />
            </button>
          </div>
        </li>
        <li className="grid grid-cols-[28px_1fr] gap-3">
          <span className="flex size-7 items-center justify-center rounded-full border border-line-strong font-mono text-[12px] text-dim">3</span>
          <div className="min-w-0">
            <div className="font-medium text-ink">Возвращайся каждый день на 20–30 минут</div>
            <p className="mt-1 text-[14px] leading-relaxed text-mute">
              Короткие ежедневные подходы с повторением запоминаются лучше, чем марафон раз в неделю. План на день появится здесь после первого урока.
            </p>
          </div>
        </li>
      </ol>
    </section>
  );
}

// ── План на сегодня ──────────────────────────────────────

const KIND_ICON = { review: Repeat, lesson: BookOpen, problem: Code2, exam: Mic };

function TodayPlan({ primaryId }: { primaryId: string }) {
  const data = useData();
  const plan = useMemo(() => buildPlan(data, primaryId), [data, primaryId]);
  const left = plan.filter((i) => !i.done).reduce((a, i) => a + i.minutes, 0);
  const allDone = plan.length > 0 && plan.every((i) => i.done);
  return (
    <section>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">План на сегодня</h2>
        {left > 0 && <span className="text-[13.5px] text-mute">около {left} мин</span>}
      </div>
      {allDone && <p className="mt-1 text-[14.5px] text-dim">На сегодня всё. Можно взять урок сверху или отдохнуть — повторения вернутся завтра.</p>}
      <ol className="mt-4 overflow-hidden rounded-2xl border border-line">
        {plan.map((item, i) => (
          <PlanRow key={item.id} item={item} first={i === 0} primary={!item.done && plan.findIndex((x) => !x.done) === i} />
        ))}
      </ol>
    </section>
  );
}

function PlanRow({ item, first, primary }: { item: PlanItem; first: boolean; primary: boolean }) {
  const Icon = KIND_ICON[item.kind];
  const lesson = item.kind === "lesson" ? lessonById(item.to.replace(/^\/l\//, "")) : undefined;
  return (
    <li className={cx(!first && "border-t border-line")}>
      <Link
        to={item.to}
        onMouseEnter={() => void lesson?.load?.()}
        className={cx("group flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-raised/50 sm:px-5", primary && "bg-surface")}
      >
        <span
          className={cx(
            "flex size-6 shrink-0 items-center justify-center rounded-full border",
            item.done ? "border-accent bg-accent text-accent-ink" : "border-line-strong text-transparent",
          )}
          aria-label={item.done ? "сделано" : "не сделано"}
        >
          <Check className="size-3.5" strokeWidth={3} />
        </span>
        <div className="min-w-0 flex-1">
          <div className={cx("flex items-center gap-2 text-[15.5px] leading-snug", item.done ? "text-mute line-through decoration-line-strong" : "font-medium text-ink")}>
            <Icon className="size-4 shrink-0 text-mute" strokeWidth={1.8} />
            <span className="min-w-0 truncate">{item.title}</span>
          </div>
          {!item.done && <div className="mt-0.5 line-clamp-1 pl-6 text-[13.5px] text-mute">{item.sub}</div>}
        </div>
        {!item.done && item.minutes > 0 && <span className="shrink-0 font-mono text-[12px] tabular-nums text-mute">{item.minutes} мин</span>}
        {primary && (
          <span className="hidden shrink-0 items-center gap-1 rounded-lg bg-ink px-3 py-1.5 text-[13px] font-semibold text-bg sm:flex">
            Начать <ArrowRight className="size-3.5" />
          </span>
        )}
      </Link>
    </li>
  );
}

// ── Путь ─────────────────────────────────────────────────

function PathSummary({ primaryId }: { primaryId: string }) {
  const data = useData();
  const prof = professionById(primaryId) ?? PROFESSIONS[0];
  const ids = professionLessons(prof);
  const isDone = (id: string) => data.progress[id]?.status === "done" || !!data.reviews[id];
  const done = ids.filter(isDone).length;
  const stageIdx = prof.stages.findIndex((st) => st.segments.some((s) => SEGMENTS[s].lessons.some((id) => lessonById(id)?.ready && !isDone(id))));
  const stage = prof.stages[stageIdx];
  const idx = Math.round(indexOf(ids.map((id) => lessonById(id)!).filter(Boolean), data) * 100);
  const tracks = stage ? [...new Set(stage.segments.flatMap((s) => SEGMENTS[s].lessons.map((id) => id.split("/")[0])))].map(trackById).filter((t) => !!t) : [];
  return (
    <section>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-ink">Путь: {prof.title}</h2>
        <Link to="/learn" className="text-[13.5px] text-dim hover:text-ink">
          открыть путь
        </Link>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-accent" style={{ width: `${(done / Math.max(1, ids.length)) * 100}%` }} />
        </div>
        <span className="font-mono text-[12px] tabular-nums text-mute">
          {done} из {ids.length}
        </span>
      </div>
      <dl className="mt-4 grid gap-x-8 gap-y-3 text-[14px] sm:grid-cols-2">
        {stage && (
          <div>
            <dt className="text-mute">Сейчас этап {stageIdx + 1} из {prof.stages.length}</dt>
            <dd className="mt-0.5 text-ink">
              {stage.title}
              <span className="text-mute"> · {tracks.map((t) => t!.title).join(", ")}</span>
            </dd>
          </div>
        )}
        <div>
          <dt className="text-mute">Индекс понимания</dt>
          <dd className="mt-0.5 text-ink">
            <span className="font-mono tabular-nums">{idx}</span> из 100
            <span className="text-mute"> · растёт от повторов, зачётов и задач</span>
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-[13px] text-mute">Всего в программе {LESSONS.filter((l) => l.ready).length} уроков — путь показывает только нужные для твоей профессии.</p>
    </section>
  );
}

/** Цель на день и серия дней подряд. */
function DailyGoal({ days, goal }: { days: { day: string; count: number }[]; goal: number }) {
  const today = new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10);
  const map = new Map(days.map((d) => [d.day, d.count]));
  const done = map.get(today) ?? 0;
  let streak = 0;
  const d = new Date(today + "T00:00:00Z");
  if (!done) d.setUTCDate(d.getUTCDate() - 1);
  while ((map.get(d.toISOString().slice(0, 10)) ?? 0) > 0) {
    streak++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  const pct = Math.min(1, done / goal);
  const word = streak % 10 === 1 && streak % 100 !== 11 ? "день" : streak % 10 >= 2 && streak % 10 <= 4 && (streak % 100 < 10 || streak % 100 >= 20) ? "дня" : "дней";
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px] text-mute">
      <span className="flex items-center gap-2">
        <span className="relative h-1.5 w-24 overflow-hidden rounded-full bg-line">
          <span className="absolute inset-y-0 left-0 rounded-full bg-accent" style={{ width: `${pct * 100}%` }} />
        </span>
        <span className={done >= goal ? "text-ink" : ""}>{done >= goal ? `цель выполнена · ${done}` : `сегодня ${done} из ${goal}`}</span>
      </span>
      <span className="flex items-center gap-1.5">
        <Flame className={streak ? "size-4 text-amber" : "size-4"} /> {streak} {word} подряд
      </span>
    </div>
  );
}

function dateLine() {
  const s = new Date().toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Доброй ночи" : h < 12 ? "Доброе утро" : h < 18 ? "Добрый день" : "Добрый вечер";
}

/** Календарь активности: год на десктопе, полгода на планшете, 4 месяца на телефоне. */
function Heatmap({ days }: { days: { day: string; count: number }[] }) {
  const map = new Map(days.map((d) => [d.day, d.count]));
  const today = new Date(Date.now() + 5 * 3600_000);
  const weeks = 52;
  const end = new Date(today);
  end.setUTCDate(end.getUTCDate() + (6 - ((end.getUTCDay() + 6) % 7)));
  const cols: { day: string; count: number; future: boolean }[][] = [];
  for (let w = weeks - 1; w >= 0; w--) {
    const col = [];
    for (let d = 6; d >= 0; d--) {
      const date = new Date(end);
      date.setUTCDate(date.getUTCDate() - w * 7 - d);
      const key = date.toISOString().slice(0, 10);
      col.push({ day: key, count: map.get(key) ?? 0, future: date > today });
    }
    cols.push(col);
  }
  const total = days.reduce((a, d) => a + d.count, 0);
  const level = (c: number) => (c === 0 ? 0 : c < 2 ? 1 : c < 4 ? 2 : c < 7 ? 3 : 4);
  const bg = ["var(--color-raised)", "color-mix(in oklab, var(--color-accent) 25%, var(--color-raised))", "color-mix(in oklab, var(--color-accent) 50%, var(--color-raised))", "color-mix(in oklab, var(--color-accent) 75%, var(--color-raised))", "var(--color-accent)"];

  return (
    <div>
      <div className="flex gap-[3px]">
        {cols.map((col, w) => (
          <div key={w} className={cx("grid flex-1 gap-[3px]", w < 52 - 17 && "max-md:hidden", w < 52 - 30 && "max-lg:hidden")}>
            {col.map((c) => (
              <div
                key={c.day}
                title={`${c.day}: ${c.count}`}
                className="aspect-square rounded-[3px]"
                style={{ background: c.future ? "transparent" : bg[level(c.count)] }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-2.5 text-[12px] text-mute">
        {total ? `${total} действий за год` : "Пройди урок, реши задачу или интервью — здесь появится след."}
      </div>
    </div>
  );
}
