import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { PageHeader } from "../../app/Layout";
import { useData } from "../../app/data";
import { lessonById, trackById, type Lesson } from "../../content/catalog";
import { PROFESSIONS, SEGMENTS, professionById } from "../../content/roadmaps";
import { cx } from "../../ui/cx";
import { LessonIcon } from "../../ui/LessonIcon";
import { Segmented } from "../../ui/Segmented";
import { usePrimaryProfession } from "../roadmap/Roadmap";
import { Trail } from "./TrackPage";
import { TracksLibrary } from "./TracksPage";

// «Учиться»: по умолчанию — один путь по основной профессии, этап за этапом.
// Вся библиотека треков — второй вкладкой, для тех, кто знает, что ищет.

type Tab = "path" | "all";

export function LearnPage() {
  const [sp, setSp] = useSearchParams();
  const tab: Tab = sp.get("tab") === "all" ? "all" : "path";
  return (
    <div className="pb-16">
      <PageHeader title="Учиться" />
      <div className="px-5 pt-2 md:px-10">
        <Segmented<Tab>
          value={tab}
          onChange={(v) => setSp(v === "path" ? {} : { tab: v }, { replace: true })}
          options={[
            { value: "path", label: "Мой путь" },
            { value: "all", label: "Все треки" },
          ]}
        />
        <div className="mt-6">{tab === "path" ? <MyPath /> : <TracksLibrary />}</div>
      </div>
    </div>
  );
}

function MyPath() {
  const data = useData();
  const [primaryId] = usePrimaryProfession();
  const prof = professionById(primaryId) ?? PROFESSIONS[0];

  // этапы → уроки по порядку, без повторов
  const stages = useMemo(() => {
    const seen = new Set<string>();
    return prof.stages.map((st) => {
      const lessons: Lesson[] = [];
      for (const seg of st.segments)
        for (const id of SEGMENTS[seg].lessons) {
          const l = lessonById(id);
          if (l && !seen.has(id)) {
            seen.add(id);
            lessons.push(l);
          }
        }
      return { title: st.title, lessons };
    });
  }, [prof]);

  const isDone = (l: Lesson) => data.progress[l.id]?.status === "done" || !!data.reviews[l.id];
  const current = stages.findIndex((s) => s.lessons.some((l) => l.ready && !isDone(l)));
  const next = current >= 0 ? stages[current].lessons.find((l) => l.ready && !isDone(l)) : undefined;
  const [open, setOpen] = useState<number | null>(null);
  const openIdx = open ?? current;
  const total = stages.reduce((a, s) => a + s.lessons.length, 0);
  const doneAll = stages.reduce((a, s) => a + s.lessons.filter(isDone).length, 0);

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <div className="text-[13.5px] text-mute">Профессия</div>
          <div className="text-[20px] font-semibold tracking-[-0.01em] text-ink">{prof.title}</div>
        </div>
        <Link to="/roadmaps" className="text-[13.5px] text-dim hover:text-ink">
          сменить или сравнить профессии
        </Link>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-accent" style={{ width: `${(doneAll / Math.max(1, total)) * 100}%` }} />
        </div>
        <span className="font-mono text-[12px] tabular-nums text-mute">
          {doneAll} из {total}
        </span>
      </div>

      {next && (
        <Link
          to={`/l/${next.id}`}
          onMouseEnter={() => void next.load?.()}
          className="group mt-6 flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-line-strong sm:p-5"
        >
          <LessonIcon id={next.id} trackColor={trackById(next.track)?.color} className="size-6 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="text-[13px] text-mute">Следующий урок · {trackById(next.track)?.title}</div>
            <div className="mt-0.5 text-[17px] font-semibold leading-snug text-ink">{next.title}</div>
            <div className="mt-0.5 line-clamp-1 text-[13.5px] text-mute">{next.summary}</div>
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-[14px] font-semibold text-bg sm:flex">
            Начать <ArrowRight className="size-4" />
          </span>
        </Link>
      )}

      <ol className="mt-8">
        {stages.map((st, i) => {
          const done = st.lessons.filter(isDone).length;
          const complete = done === st.lessons.length;
          const expanded = openIdx === i;
          return (
            <li key={st.title} className="border-b border-line last:border-0">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? -1 : i)}
                className="group flex w-full items-center gap-3 rounded-xl py-3.5 text-left"
              >
                <span
                  className={cx(
                    "flex size-8 shrink-0 items-center justify-center rounded-full border-2 font-mono text-[12.5px] transition-colors",
                    complete ? "border-accent bg-accent text-accent-ink" : i === current ? "border-ink text-ink" : "border-line-strong text-mute group-hover:border-dim group-hover:text-ink",
                  )}
                >
                  {complete ? <Check className="size-3.5" strokeWidth={2.6} /> : i + 1}
                </span>
                <span className={cx("flex-1 text-[16px] font-medium transition-colors", i === current ? "text-ink" : "text-dim group-hover:text-ink")}>{st.title}</span>
                {i === current && <span className="text-[12.5px] text-accent">сейчас</span>}
                <span className="font-mono text-[12px] tabular-nums text-mute">
                  {done}/{st.lessons.length}
                </span>
                <ChevronDown className={cx("size-4 text-mute transition-transform duration-300", expanded && "rotate-180")} />
              </button>
              <div className="expand" data-open={expanded} inert={!expanded}>
                <div>
                  {(
                    <Trail
                      className="mb-6 mt-2"
                      lessons={st.lessons}
                      numberOf={(l) => st.lessons.indexOf(l) + 1}
                      colorOf={(l) => trackById(l.track)?.color ?? "var(--color-dim)"}
                      nextId={next?.id}
                    />
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
