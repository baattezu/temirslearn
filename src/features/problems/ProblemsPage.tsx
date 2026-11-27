import {
  ArrowDownWideNarrow,
  ArrowLeftRight,
  Binary,
  Blocks,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  CircleDashed,
  Coins,
  Columns3,
  Database,
  Flame,
  GitBranch,
  Grid3x3,
  Hash,
  Layers,
  Leaf,
  Link2,
  Network,
  Search,
  Swords,
  Table,
  TreeDeciduous,
  Triangle,
  Undo2,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { PageHeader } from "../../app/Layout";
import { useData } from "../../app/data";
import { useLocalStorage } from "../../lib/hooks";
import { PROBLEMS, type Problem } from "../../problems";
import { cx } from "../../ui/cx";
import { Input } from "../../ui/Field";
import { Select } from "../../ui/Select";

type Diff = Problem["difficulty"];

export const DIFF: Record<Diff, { label: string; tone: "ok" | "amber" | "bad"; icon: LucideIcon; color: string }> = {
  easy: { label: "Easy", tone: "ok", icon: Leaf, color: "var(--color-easy)" },
  medium: { label: "Medium", tone: "amber", icon: Flame, color: "var(--color-medium)" },
  hard: { label: "Hard", tone: "bad", icon: Swords, color: "var(--color-hard)" },
};

/** Сложность текстом, как в таблице LeetCode. */
export function DiffText({ d }: { d: Diff }) {
  return (
    <span className="w-12 shrink-0 text-right text-[13px]" style={{ color: DIFF[d].color }}>
      {d === "medium" ? "Med." : DIFF[d].label}
    </span>
  );
}

/** Значок сложности: иконка + цвет, как бейдж. */
export function DiffBadge({ d, compact }: { d: Diff; compact?: boolean }) {
  const D = DIFF[d];
  const I = D.icon;
  return (
    <span
      className="inline-flex h-[22px] shrink-0 items-center gap-1 rounded-md border px-1.5 font-mono text-[11px] font-medium uppercase tracking-wide"
      style={{ color: D.color, borderColor: `color-mix(in oklab, ${D.color} 30%, transparent)`, background: `color-mix(in oklab, ${D.color} 10%, transparent)` }}
    >
      <I className="size-3" strokeWidth={2.2} />
      {!compact && D.label}
    </span>
  );
}

export const TOPICS: { id: string; icon: LucideIcon; color: string }[] = [
  { id: "Массивы и хеши", icon: Hash, color: "var(--color-accent)" },
  { id: "Два указателя", icon: ArrowLeftRight, color: "var(--color-accent)" },
  { id: "Скользящее окно", icon: Columns3, color: "var(--color-accent)" },
  { id: "Стек", icon: Layers, color: "var(--color-blue)" },
  { id: "Бинарный поиск", icon: Search, color: "var(--color-blue)" },
  { id: "Связные списки", icon: Link2, color: "var(--color-blue)" },
  { id: "Деревья", icon: TreeDeciduous, color: "var(--color-ok)" },
  { id: "Trie", icon: GitBranch, color: "var(--color-ok)" },
  { id: "Кучи", icon: Triangle, color: "var(--color-ok)" },
  { id: "Перебор с возвратом", icon: Undo2, color: "var(--color-violet)" },
  { id: "Графы", icon: Network, color: "var(--color-violet)" },
  { id: "Динамика 1D", icon: Table, color: "var(--color-amber)" },
  { id: "Динамика 2D", icon: Grid3x3, color: "var(--color-amber)" },
  { id: "Жадные", icon: Coins, color: "var(--color-amber)" },
  { id: "Интервалы", icon: CalendarRange, color: "var(--color-amber)" },
  { id: "Математика и биты", icon: Binary, color: "var(--color-teal)" },
  { id: "Сортировки", icon: ArrowDownWideNarrow, color: "var(--color-teal)" },
  { id: "Дизайн структур", icon: Blocks, color: "var(--color-violet)" },
  { id: "SQL", icon: Database, color: "var(--color-rose)" },
  { id: "Многопоточность", icon: Workflow, color: "var(--color-rose)" },
];
export const topicMeta = (id: string) => TOPICS.find((t) => t.id === id) ?? { id, icon: Blocks, color: "var(--color-mute)" };

export function TopicIcon({ topic, className }: { topic: string; className?: string }) {
  const t = topicMeta(topic);
  const I = t.icon;
  return <I className={cx("size-4 shrink-0", className)} style={{ color: t.color }} strokeWidth={1.9} />;
}

const LISTS: { id: string; label: string; about: string }[] = [
  { id: "blind75", label: "Blind 75", about: "легендарный список с собесов FAANG" },
  { id: "neetcode150", label: "NeetCode 150", about: "Blind 75 + ещё 75 по паттернам" },
  { id: "grind75", label: "Grind 75", about: "план подготовки за 8 недель" },
  { id: "sql50", label: "SQL 50", about: "топ задач на SQL" },
  { id: "concurrency", label: "Многопоточность", about: "классика LeetCode Concurrency" },
  { id: "top-interview", label: "Top Interview", about: "частые вопросы вне списков" },
];

type Status = "all" | "solved" | "tried" | "new";
type Sort = "topic" | "difficulty" | "number" | "unsolved";
type Cat = "all" | "algo" | "sql" | "conc" | "design";
const DIFF_ORDER: Record<Diff, number> = { easy: 0, medium: 1, hard: 2 };
const catOf = (p: Problem): Cat => (p.topic === "SQL" ? "sql" : p.topic === "Многопоточность" ? "conc" : p.topic === "Дизайн структур" ? "design" : "algo");
const CATS: { id: Cat; label: string; icon: LucideIcon; color: string }[] = [
  { id: "all", label: "Все", icon: Blocks, color: "var(--color-ink)" },
  { id: "algo", label: "Алгоритмы", icon: Workflow, color: "var(--color-medium)" },
  { id: "design", label: "Дизайн структур", icon: Layers, color: "var(--color-violet)" },
  { id: "sql", label: "Базы данных", icon: Database, color: "var(--color-blue)" },
  { id: "conc", label: "Многопоточность", icon: Network, color: "var(--color-rose)" },
];

interface Filter {
  diff: Diff | "all";
  topic: string | null;
  list: string | null;
  status: Status;
  sort: Sort;
  cat: Cat;
}

export function ProblemsPage() {
  const { submissions } = useData();
  const [q, setQ] = useState("");
  const [raw, setF] = useLocalStorage<Filter>("tl.problems.f2", { diff: "all", topic: null, list: null, status: "all", sort: "number", cat: "all" });
  const f: Filter = Object.assign({ diff: "all", topic: null, list: null, status: "all", sort: "number", cat: "all" } as Filter, raw);
  const [showAllTopics, setShowAllTopics] = useState(false);

  const statusOf = (p: Problem): Status => (submissions[p.id]?.solved ? "solved" : submissions[p.id] ? "tried" : "new");
  const needle = q.trim().toLowerCase();
  const list = useMemo(() => {
    const out = PROBLEMS.filter(
      (p) =>
        (f.cat === "all" || catOf(p) === f.cat) &&
        (f.diff === "all" || p.difficulty === f.diff) &&
        (!f.topic || p.topic === f.topic) &&
        (!f.list || p.lists?.includes(f.list)) &&
        (f.status === "all" || statusOf(p) === f.status) &&
        (!needle || p.title.toLowerCase().includes(needle) || p.tags.some((t) => t.toLowerCase().includes(needle)) || String(p.lc ?? "") === needle),
    );
    const topicIdx = (p: Problem) => {
      const i = TOPICS.findIndex((t) => t.id === p.topic);
      return i < 0 ? 99 : i;
    };
    const by: Record<Sort, (a: Problem, b: Problem) => number> = {
      topic: (a, b) => topicIdx(a) - topicIdx(b) || DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty],
      difficulty: (a, b) => DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty] || (a.lc ?? 1e9) - (b.lc ?? 1e9),
      number: (a, b) => (a.lc ?? 1e9) - (b.lc ?? 1e9),
      unsolved: (a, b) => Number(statusOf(a) === "solved") - Number(statusOf(b) === "solved") || DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty],
    };
    return out.sort(by[f.sort]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw, needle, submissions]);

  const inCat = PROBLEMS.filter((p) => f.cat === "all" || catOf(p) === f.cat);
  const topics = TOPICS.map((t) => ({ ...t, n: inCat.filter((p) => p.topic === t.id).length })).filter((t) => t.n);
  const solvedAll = PROBLEMS.filter((p) => submissions[p.id]?.solved).length;
  const active = (f.diff !== "all" ? 1 : 0) + (f.topic ? 1 : 0) + (f.list ? 1 : 0) + (f.status !== "all" ? 1 : 0) + (f.cat !== "all" ? 1 : 0);

  return (
    <div className="pb-14">
      <PageHeader title="Задачи" />
      <div className="grid grid-cols-1 gap-8 px-5 pt-1 md:px-10 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          {/* темы — пилюли с числом, как у LeetCode */}
          <div className={cx("flex flex-wrap items-center gap-x-1 gap-y-1.5", !showAllTopics && "max-h-[34px] overflow-hidden")}>
            {topics.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setF({ ...f, topic: f.topic === t.id ? null : t.id })}
                className={cx("flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[13.5px]", f.topic === t.id ? "bg-ink text-bg" : "text-dim hover:text-ink")}
              >
                {t.id}
                <span className={cx("rounded-full px-1.5 font-mono text-[11px]", f.topic === t.id ? "bg-bg/15" : "bg-raised text-mute")}>{t.n}</span>
              </button>
            ))}
          </div>
          {topics.length > 6 && (
            <button type="button" onClick={() => setShowAllTopics((v) => !v)} className="mt-1 flex items-center gap-1 px-2.5 text-[12.5px] text-mute hover:text-ink">
              {showAllTopics ? "свернуть" : "все темы"} <ChevronDown className={cx("size-3.5 transition-transform", showAllTopics && "rotate-180")} />
            </button>
          )}

          {/* категории */}
          <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
            {CATS.map((c) => {
              const I = c.icon;
              const on = f.cat === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setF({ ...f, cat: c.id, topic: null })}
                  className={cx("flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[14px]", on ? "bg-ink font-medium text-bg" : "bg-raised text-dim hover:bg-line hover:text-ink")}
                >
                  <I className="size-4" style={on ? undefined : { color: c.color }} strokeWidth={1.9} />
                  {c.label}
                </button>
              );
            })}
          </div>

          {/* поиск и фильтры */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <div className="relative min-w-[200px] flex-1 md:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mute" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск задач" className="h-9 rounded-lg pl-9 text-[13.5px]" />
            </div>
            <Select<Diff | "all">
              className="w-[130px]"
              value={f.diff}
              onChange={(diff) => setF({ ...f, diff })}
              options={[
                { value: "all", label: "Сложность" },
                ...(["easy", "medium", "hard"] as Diff[]).map((d) => ({ value: d, label: <span style={{ color: DIFF[d].color }}>{DIFF[d].label}</span> })),
              ]}
            />
            <Select<Status>
              className="w-[130px]"
              value={f.status}
              onChange={(status) => setF({ ...f, status })}
              options={[
                { value: "all", label: "Статус" },
                { value: "new", label: "Новые" },
                { value: "tried", label: "Начатые" },
                { value: "solved", label: "Решённые" },
              ]}
            />
            <Select<Sort>
              className="w-[170px]"
              icon={<ArrowDownWideNarrow className="size-3.5 shrink-0 text-mute" />}
              value={f.sort}
              onChange={(sort) => setF({ ...f, sort })}
              options={[
                { value: "number", label: "По номеру" },
                { value: "topic", label: "По темам" },
                { value: "difficulty", label: "По сложности" },
                { value: "unsolved", label: "Нерешённые выше" },
              ]}
            />
            <span className="ml-auto flex items-center gap-2 text-[13px] text-mute">
              {active > 0 && (
                <button type="button" onClick={() => setF({ diff: "all", topic: null, list: null, status: "all", sort: f.sort, cat: "all" })} className="hover:text-ink">
                  сбросить
                </button>
              )}
              <span className="font-mono tabular-nums">{list.length}</span>
            </span>
          </div>

          {/* таблица */}
          <div className="mt-3 overflow-hidden rounded-xl">
            {list.map((p, i) => (
              <ProblemRow key={p.id} p={p} odd={i % 2 === 1} />
            ))}
            {!list.length && <div className="rounded-xl border border-dashed border-line px-4 py-10 text-center text-sm text-mute">Ничего не подошло под фильтр</div>}
          </div>
        </div>

        <aside className="grid content-start gap-6 max-xl:order-first">
          <SolvedCard solved={solvedAll} />
          <section className="max-xl:hidden">
            <h2 className="mb-2 text-[14px] font-semibold text-ink">Подборки</h2>
            <div className="grid gap-0.5">
              {LISTS.map((l) => {
                const items = PROBLEMS.filter((p) => p.lists?.includes(l.id));
                const done = items.filter((p) => submissions[p.id]?.solved).length;
                const on = f.list === l.id;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setF({ ...f, list: on ? null : l.id })}
                    className={cx("flex items-center gap-3 rounded-lg px-2.5 py-2 text-left", on ? "bg-raised" : "hover:bg-surface")}
                  >
                    <span className="min-w-0 flex-1">
                      <span className={cx("block text-[14px]", on ? "font-medium text-ink" : "text-dim")}>{l.label}</span>
                      <span className="block truncate text-[12px] text-mute">{l.about}</span>
                    </span>
                    <span className="font-mono text-[12px] tabular-nums text-mute">
                      {done}/{items.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

/** Сводка решённого: кольцо + разбивка Easy / Med / Hard. */
function SolvedCard({ solved }: { solved: number }) {
  const { submissions } = useData();
  const rows = (["easy", "medium", "hard"] as Diff[]).map((d) => {
    const all = PROBLEMS.filter((p) => p.difficulty === d);
    return { d, total: all.length, solved: all.filter((p) => submissions[p.id]?.solved).length };
  });
  const R = 42;
  const C = 2 * Math.PI * R;
  let off = 0;
  return (
    <div className="flex items-center gap-5 rounded-2xl bg-surface p-4">
      <div className="relative size-[104px] shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle cx="50" cy="50" r={R} fill="none" stroke="var(--color-raised)" strokeWidth="6" />
          {rows.map((r) => {
            const len = (r.solved / PROBLEMS.length) * C;
            const el = <circle key={r.d} cx="50" cy="50" r={R} fill="none" stroke={DIFF[r.d].color} strokeWidth="6" strokeDasharray={`${len} ${C}`} strokeDashoffset={-off} />;
            off += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-[22px] font-semibold leading-none text-ink">{solved}</span>
          <span className="mt-1 text-[11.5px] text-mute">из {PROBLEMS.length}</span>
        </div>
      </div>
      <div className="grid flex-1 gap-1.5">
        {rows.map((r) => (
          <div key={r.d} className="flex items-baseline justify-between rounded-lg bg-raised px-2.5 py-1.5 text-[13px]">
            <span style={{ color: DIFF[r.d].color }}>{r.d === "medium" ? "Med." : DIFF[r.d].label}</span>
            <span className="font-mono tabular-nums text-ink">
              {r.solved}
              <span className="text-mute">/{r.total}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProblemRow({ p, odd }: { p: Problem; odd: boolean }) {
  const { submissions } = useData();
  const s = submissions[p.id];
  return (
    <Link to={`/problems/${p.id}`} className={cx("group flex min-w-0 items-center gap-3 px-3 py-2.5 hover:bg-raised sm:px-4", odd ? "bg-transparent" : "bg-surface")}>
      <span className="w-4 shrink-0">
        {s?.solved ? <CheckCircle2 className="size-4 text-easy" /> : s ? <CircleDashed className="size-4 text-medium" /> : null}
      </span>
      <span className="min-w-0 flex-1 truncate text-[14.5px] text-ink">
        {p.lc ? `${p.lc}. ` : ""}
        {p.title}
      </span>
      <span className="hidden w-40 shrink-0 items-center gap-1.5 truncate text-[12.5px] text-mute md:flex">
        <TopicIcon topic={p.topic} className="size-3.5" />
        <span className="truncate">{p.topic}</span>
      </span>
      {p.lists?.includes("blind75") && <span className="hidden shrink-0 text-[11.5px] text-blue lg:inline">Blind 75</span>}
      <DiffText d={p.difficulty} />
    </Link>
  );
}
