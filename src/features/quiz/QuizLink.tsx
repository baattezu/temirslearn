import { ArrowRight, Flame, Zap } from "lucide-react";
import { Link } from "react-router";
import { useApi } from "../../lib/hooks";
import { cx } from "../../ui/cx";

type Summary = { days: { day: string; count: number }[]; today: string; due: number };

/** Серия квизов: сегодня не отвечал — серия ещё жива до конца дня. */
export function quizStreak(days: Summary["days"], today: string) {
  const map = new Map(days.map((d) => [d.day, d.count]));
  const d = new Date(today + "T00:00:00Z");
  if (!map.get(today)) d.setUTCDate(d.getUTCDate() - 1);
  let n = 0;
  while ((map.get(d.toISOString().slice(0, 10)) ?? 0) > 0) {
    n++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return n;
}

/** Строка-вход в квизтайм: огонёк, сегодня, пора повторить. */
export function QuizTimeLink({ className }: { className?: string }) {
  const { data } = useApi<Summary>("/quiz/summary");
  const todayCount = data?.days.find((d) => d.day === data.today)?.count ?? 0;
  const streak = data ? quizStreak(data.days, data.today) : 0;
  const sub = !data
    ? "вопросы по всем темам без конца"
    : todayCount
      ? `сегодня ${todayCount} ${todayCount % 10 === 1 && todayCount % 100 !== 11 ? "ответ" : todayCount % 10 >= 2 && todayCount % 10 <= 4 && (todayCount % 100 < 10 || todayCount % 100 >= 20) ? "ответа" : "ответов"}${data.due ? ` · пора повторить ${data.due}` : ""}`
      : streak
        ? "сегодня ещё ни одного ответа — серия ждёт"
        : "один ответ в день — и огонёк горит";
  return (
    <Link to="/quiz/daily" className={cx("group flex items-center gap-4 rounded-2xl border border-line px-4 py-4 hover:border-line-strong hover:bg-surface", className)}>
      <Zap className="size-5 shrink-0 text-dim" strokeWidth={1.8} />
      <div className="min-w-0 flex-1">
        <div className="font-medium text-ink">Квизтайм</div>
        <div className="truncate text-[13px] text-mute">{sub}</div>
      </div>
      <span className={cx("flex shrink-0 items-center gap-1 font-mono text-[13px]", todayCount ? "text-amber" : "text-mute")}>
        <Flame className={cx("size-4", todayCount > 0 && "fill-amber/30")} /> {streak}
      </span>
      <ArrowRight className="size-4 shrink-0 text-mute transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
    </Link>
  );
}
