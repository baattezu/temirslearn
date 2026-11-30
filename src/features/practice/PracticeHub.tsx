import { ArrowRight, CheckCircle2, Circle, CircleDashed, Keyboard, Mic, PencilRuler } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { LANGS, LEVELS, ROLES, type Lang, type Level, type RoleId } from "../../../shared/interview";
import { PageHeader } from "../../app/Layout";
import { useData } from "../../app/data";
import { CODE_LANGS, CODE_PROJECTS } from "../../content/code";
import { GENS } from "../../content/practice";
import { api } from "../../lib/api";
import { ago } from "../../lib/format";
import { useApi, useLocalStorage } from "../../lib/hooks";
import { dueLessons } from "../../lib/mastery";
import { PROBLEMS, type Problem } from "../../problems";
import { Button } from "../../ui/Button";
import { cx } from "../../ui/cx";
import { Select } from "../../ui/Select";
import { roleLabel, scoreTone } from "../interview/InterviewHome";
import { RoleIcon } from "../interview/roleIcons";
import type { InterviewListItem } from "../interview/types";
import { DiffText, TopicIcon } from "../problems/ProblemsPage";
import { HeatGrid, ReviewSession } from "../review/ReviewPage";
import { suggestProblem } from "../home/plan";
import { QuizTimeLink } from "../quiz/QuizLink";

// «Практика»: повторение прямо здесь, несколько задач на сегодня, быстрый старт интервью и математика.

const DIFF = { easy: 0, medium: 1, hard: 2 } as const;

function Head({ title, count, to, link }: { title: string; count?: number; to: string; link: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">
        {title}
        {!!count && <span className="ml-2 font-mono text-[12.5px] font-normal text-amber">{count}</span>}
      </h2>
      <Link to={to} className="text-[13px] text-dim hover:text-ink">
        {link}
      </Link>
    </div>
  );
}

export function PracticeHub() {
  const data = useData();
  const due = useMemo(() => dueLessons(data).length, [data]);

  // 5 задач: к текущей теме, потом нерешённые из Blind 75 по возрастанию сложности
  const picks = useMemo(() => {
    const out: Problem[] = [];
    const sug = suggestProblem(data);
    if (sug) out.push(sug.problem);
    const tried = PROBLEMS.filter((p) => data.submissions[p.id] && !data.submissions[p.id].solved);
    const fresh = PROBLEMS.filter((p) => p.lists?.includes("blind75") && !data.submissions[p.id]).sort((a, b) => DIFF[a.difficulty] - DIFF[b.difficulty]);
    for (const p of [...tried, ...fresh]) if (out.length < 5 && !out.includes(p)) out.push(p);
    return out;
  }, [data]);
  const solved = PROBLEMS.filter((p) => data.submissions[p.id]?.solved).length;
  const mathSolved = GENS.filter((g) => (data.practice[g.id]?.solved ?? 0) > 0).length;

  return (
    <div className="pb-16">
      <PageHeader title="Практика" />
      <div className="grid grid-cols-1 gap-12 px-5 pt-2 md:px-10 xl:grid-cols-2 xl:gap-10">
        <section className="min-w-0">
          <Head title="Повторение" count={due} to="/review" link="все темы и режим" />
          <ReviewSession />
          <h3 className="mb-3 mt-8 text-[14px] font-semibold text-ink">Свежесть пройденных тем</h3>
          <HeatGrid />
        </section>

        <div className="grid min-w-0 grid-cols-1 content-start gap-12">
          <section>
            <Head title="Квизы" to="/quiz" link="по темам" />
            <QuizTimeLink />
          </section>

          <section>
            <Head title="Задачи на сегодня" to="/problems" link={`все · решено ${solved} из ${PROBLEMS.length}`} />
            <div className="overflow-hidden rounded-2xl border border-line">
              {picks.map((p, i) => {
                const s = data.submissions[p.id];
                return (
                  <Link
                    key={p.id}
                    to={`/problems/${p.id}`}
                    className={cx("flex items-center gap-3 px-4 py-3 hover:bg-raised", i % 2 === 0 ? "bg-surface" : "bg-bg", i > 0 && "border-t border-line/60")}
                  >
                    {s?.solved ? <CheckCircle2 className="size-4 shrink-0 text-easy" /> : s ? <CircleDashed className="size-4 shrink-0 text-medium" /> : <Circle className="size-4 shrink-0 text-line-strong" />}
                    <TopicIcon topic={p.topic} />
                    <span className="min-w-0 flex-1 truncate text-[14.5px] text-ink">
                      {p.lc && <span className="mr-1.5 font-mono text-[12px] text-mute">{p.lc}.</span>}
                      {p.title}
                    </span>
                    <DiffText d={p.difficulty} />
                  </Link>
                );
              })}
            </div>
          </section>

          <Link to="/code" className="group flex items-center gap-4 rounded-2xl border border-line px-4 py-4 hover:border-line-strong hover:bg-surface">
            <Keyboard className="size-5 shrink-0 text-dim" strokeWidth={1.8} />
            <div className="min-w-0 flex-1">
              <div className="font-medium text-ink">Набор кода</div>
              <div className="truncate text-[13px] text-mute">Перепечатать настоящий проект руками: TaskForge, пул потоков, мини-Redis</div>
            </div>
            <span className="shrink-0 font-mono text-[12.5px] text-dim">
              {CODE_PROJECTS.length} · {CODE_LANGS.length} яз.
            </span>
            <ArrowRight className="size-4 shrink-0 text-mute transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
          </Link>

          <InterviewQuick />

          <Link to="/math" className="group flex items-center gap-4 rounded-2xl border border-line px-4 py-4 hover:border-line-strong hover:bg-surface">
            <PencilRuler className="size-5 shrink-0 text-dim" strokeWidth={1.8} />
            <div className="min-w-0 flex-1">
              <div className="font-medium text-ink">Математика на бумаге</div>
              <div className="truncate text-[13px] text-mute">Разбор метода, свои задачи, проверка фото решения</div>
            </div>
            <span className="shrink-0 font-mono text-[12.5px] text-dim">
              {mathSolved} / {GENS.length}
            </span>
            <ArrowRight className="size-4 shrink-0 text-mute transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Интервью в одну строку настроек + последние попытки. */
function InterviewQuick() {
  const navigate = useNavigate();
  const [cfg, setCfg] = useLocalStorage<{ role: RoleId; level: Level; lang: Lang; count: number }>("tl.interview", {
    role: "backend-java",
    level: "middle",
    lang: "en",
    count: 5,
  });
  const { data: history } = useApi<InterviewListItem[]>("/interviews");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const recent = (history ?? []).filter((i) => !i.topic && i.finished_at).slice(0, 3);
  const start = async () => {
    setBusy(true);
    setErr(null);
    try {
      const { id } = await api<{ id: string }>("/interviews", { method: "POST", json: cfg });
      navigate(`/interview/${id}`);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <section>
      <Head title="Интервью голосом" to="/interview" link="настроить подробнее" />
      <div className="rounded-2xl border border-line bg-surface p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Select<RoleId>
            className="min-w-[180px] flex-1"
            icon={<RoleIcon role={cfg.role} className="size-4 shrink-0" />}
            value={cfg.role}
            onChange={(role) => setCfg({ ...cfg, role })}
            options={ROLES.map((r) => ({ value: r.id, label: r.label }))}
          />
          <Select<Level> value={cfg.level} onChange={(level) => setCfg({ ...cfg, level })} options={LEVELS.map((l) => ({ value: l.id, label: l.label }))} />
          <Select<Lang> value={cfg.lang} onChange={(lang) => setCfg({ ...cfg, lang })} options={LANGS.map((l) => ({ value: l.id, label: l.label }))} />
        </div>
        <Button variant="primary" block className="mt-3" icon={<Mic className="size-4" />} loading={busy} onClick={start}>
          Начать — {cfg.count} вопросов
        </Button>
        {err && <div className="mt-2 text-[13px] text-bad">{err}</div>}
        {recent.length > 0 && (
          <ul className="mt-4 grid gap-1 border-t border-line pt-3">
            {recent.map((i) => (
              <li key={i.id}>
                <Link to={`/interview/${i.id}`} className="flex items-center gap-2 rounded-lg px-1 py-1.5 text-[13.5px] hover:bg-raised">
                  <span className="min-w-0 flex-1 truncate text-dim">
                    {roleLabel(i.role)} · {i.level}
                  </span>
                  <span className="text-[12px] text-mute">{ago(i.created_at)}</span>
                  {i.score != null && <span className={cx("w-8 text-right font-mono text-[13px]", scoreTone(i.score))}>{i.score}</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** Старые адреса тренажёра: /practice/<gen> → /math/<gen>. */
export function LegacyMathRedirect() {
  const { genId = "" } = useParams();
  return <Navigate to={`/math/${genId}`} replace />;
}
