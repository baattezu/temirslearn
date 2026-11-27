import { ArrowRight, Code2, Mic, PencilRuler, Repeat, type LucideIcon } from "lucide-react";
import { useMemo } from "react";
import { Link, Navigate, useParams } from "react-router";
import { PageHeader } from "../../app/Layout";
import { useData } from "../../app/data";
import { GENS } from "../../content/practice";
import { useApi } from "../../lib/hooks";
import { dueLessons } from "../../lib/mastery";
import { PROBLEMS } from "../../problems";
import { cx } from "../../ui/cx";
import { DiffBadge, TopicIcon } from "../problems/ProblemsPage";
import { suggestProblem } from "../home/plan";

// «Практика»: всё, где ты отвечаешь сам, — повторение, задачи, математика, интервью.
// Строки, а не плитки: у каждой строки есть одно число из твоих данных и одно действие.

function Row({ to, icon: Icon, title, fact, sub, tone }: { to: string; icon: LucideIcon; title: string; fact: string; sub: string; tone?: "amber" }) {
  return (
    <Link to={to} className="group flex items-center gap-4 border-b border-line py-4 last:border-0">
      <Icon className={cx("size-5 shrink-0", tone === "amber" ? "text-amber" : "text-dim")} strokeWidth={1.8} />
      <div className="min-w-0 flex-1">
        <div className="text-[17px] font-medium text-ink">{title}</div>
        <div className="truncate text-[13.5px] text-mute">{sub}</div>
      </div>
      <span className={cx("shrink-0 font-mono text-[13px] tabular-nums", tone === "amber" ? "text-amber" : "text-dim")}>{fact}</span>
      <ArrowRight className="size-4 shrink-0 text-mute transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
    </Link>
  );
}

export function PracticeHub() {
  const data = useData();
  const due = useMemo(() => dueLessons(data).length, [data]);
  const solved = PROBLEMS.filter((p) => data.submissions[p.id]?.solved).length;
  const mathSolved = GENS.filter((g) => (data.practice[g.id]?.solved ?? 0) > 0).length;
  const { data: ivs } = useApi<{ score: number | null; topic: string | null }[]>("/interviews");
  const lastScore = ivs?.find((i) => i.score !== null && !i.topic)?.score;
  const suggestion = useMemo(() => suggestProblem(data), [data]);

  return (
    <div className="pb-16">
      <PageHeader title="Практика" />
      <div className="max-w-3xl px-5 pt-2 md:px-10">
        <div>
          <Row
            to="/review"
            icon={Repeat}
            title="Повторение"
            tone={due ? "amber" : undefined}
            fact={due ? `${due} пора` : "всё свежее"}
            sub={due ? "Темы, которые начали забываться. Вспомни, не подглядывая." : "Пройденные темы ещё держатся. Загляни завтра."}
          />
          <Row to="/problems" icon={Code2} title="Задачи" fact={`${solved} / ${PROBLEMS.length}`} sub="LeetCode-топ по паттернам, SQL и многопоточность" />
          <Row to="/math" icon={PencilRuler} title="Математика на бумаге" fact={`${mathSolved} / ${GENS.length}`} sub="Разбор метода, свои задачи, проверка фото решения" />
          <Row to="/interview" icon={Mic} title="Интервью голосом" fact={lastScore != null ? `${lastScore} балл` : "ещё не было"} sub="Вопросы по роли, ответ вслух, разбор от ИИ" />
        </div>

        {suggestion && (
          <section className="mt-10">
            <h2 className="text-[15px] font-semibold text-ink">Задача к тому, что ты учишь</h2>
            <p className="mt-0.5 text-[13.5px] text-mute">{suggestion.reason}</p>
            <Link
              to={`/problems/${suggestion.problem.id}`}
              className="mt-3 flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-line-strong"
            >
              <TopicIcon topic={suggestion.problem.topic} />
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium text-ink">{suggestion.problem.title}</div>
                <div className="truncate text-[13px] text-mute">{suggestion.problem.topic}</div>
              </div>
              <DiffBadge d={suggestion.problem.difficulty} />
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}

/** Старые адреса тренажёра: /practice/<gen> → /math/<gen>. */
export function LegacyMathRedirect() {
  const { genId = "" } = useParams();
  return <Navigate to={`/math/${genId}`} replace />;
}
