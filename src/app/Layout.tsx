import { BookOpen, ChevronLeft, Code2, Dumbbell, LogOut, NotebookPen, Settings, Sun } from "lucide-react";
import { useEffect, useMemo, type ReactNode } from "react";
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate } from "react-router";
import { trackById } from "../content/catalog";
import { dueLessons, heatColor, heatOpacity, masteryOf } from "../lib/mastery";
import { TrackIcon } from "../ui/TrackIcon";
import { Assistant } from "./Assistant";
import { api } from "../lib/api";
import { useIsPhone } from "../lib/hooks";
import { cx } from "../ui/cx";
import { IconButton } from "../ui/Button";
import { useData } from "./data";

// Четыре раздела — всё остальное живёт внутри них (design.md § Navigation)
const NAV = [
  { to: "/", label: "Сегодня", icon: Sun, end: true, match: [] as string[] },
  { to: "/learn", label: "Учиться", icon: BookOpen, match: ["/learn", "/roadmaps", "/t/", "/l/"] },
  { to: "/problems", label: "Задачи", icon: Code2, match: ["/problems"] },
  { to: "/practice", label: "Практика", icon: Dumbbell, match: ["/practice", "/math", "/review", "/interview", "/code", "/quiz"] },
  { to: "/notes", label: "Заметки", icon: NotebookPen, match: ["/notes"] },
];
const ROOTS = new Set(["/", "/learn", "/problems", "/practice", "/notes"]);
const isActiveSection = (pathname: string, n: (typeof NAV)[number]) => (n.end ? pathname === "/" : n.match.some((m) => pathname.startsWith(m)));

export function Layout() {
  const phone = useIsPhone();
  const { settings } = useData();
  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", !!settings.reduceMotion);
  }, [settings.reduceMotion]);
  const { pathname } = useLocation();
  const isRoot = ROOTS.has(pathname);

  return (
    <div className="min-h-dvh">
      <ScrollRestoration />
      {!phone && <Sidebar />}
      <main className={cx(!phone && "pl-[248px]", phone && isRoot && "pb-[calc(64px+env(safe-area-inset-bottom))]")}>
        <div key={pathname.split("/").slice(0, 2).join("/")} className="page-in">
          <Outlet />
        </div>
      </main>
      {phone && isRoot && <TabBar />}
      {/* в квизе ассистент закрывал бы варианты и «Дальше» */}
      {!/^\/quiz\/./.test(pathname) && <Assistant />}
    </div>
  );
}

function Sidebar() {
  const data = useData();
  const { pathname } = useLocation();
  const due = useMemo(() => dueLessons(data).length, [data]);
  const logout = async () => {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    location.reload();
  };
  return (
    <aside className="fixed inset-y-0 left-0 flex w-[248px] flex-col border-r border-line bg-surface/60">
      <Link to="/" className="flex h-16 shrink-0 items-center gap-2.5 px-5">
        <img src="/favicon.svg" alt="" className="size-7" />
        <span className="text-[16px] font-semibold tracking-[-0.01em] text-ink">temirslearn</span>
      </Link>
      <nav className="grid gap-0.5 px-3">
        {NAV.map((n) => {
          const active = isActiveSection(pathname, n);
          const Icon = n.icon;
          return (
            <Link
              key={n.to}
              to={n.to}
              className={cx(
                "flex h-10 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors",
                active ? "bg-raised font-medium text-ink" : "text-dim hover:bg-raised/60 hover:text-ink",
              )}
            >
              <Icon className="size-[18px]" strokeWidth={1.8} />
              {n.label}
              {n.to === "/practice" && due > 0 && (
                <span className="ml-auto rounded-full bg-amber/15 px-1.5 font-mono text-[11px] text-amber" title="тем пора повторить">
                  {due}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-7 min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        <StudyingNow />
      </div>
      <div className="flex items-center justify-between border-t border-line px-3 py-2.5">
        <NavLink
          to="/settings"
          className={({ isActive }) => cx("flex h-9 items-center gap-2.5 rounded-lg px-2 text-[13.5px] transition", isActive ? "bg-raised text-ink" : "text-dim hover:bg-raised/60 hover:text-ink")}
        >
          <img src="/assistant/face.png" alt="" className="pixel size-6 rounded-full border border-line object-cover object-top" />
          Настройки
          <Settings className="size-3.5 text-mute" />
        </NavLink>
        <IconButton label="Выйти" onClick={logout}>
          <LogOut className="size-4" />
        </IconButton>
      </div>
    </aside>
  );
}

/** «Сейчас изучаю»: треки, в которых недавно что-то делал, — вместо списка всех 26. */
function StudyingNow() {
  const data = useData();
  const { pathname } = useLocation();
  const recent = useMemo(() => {
    const last = new Map<string, number>();
    for (const [id, v] of Object.entries(data.progress)) {
      const t = id.split("/")[0];
      last.set(t, Math.max(last.get(t) ?? 0, v.at));
    }
    for (const [id, r] of Object.entries(data.reviews)) {
      const t = id.split("/")[0];
      last.set(t, Math.max(last.get(t) ?? 0, r.last));
    }
    return [...last.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => trackById(id)).filter((t) => !!t);
  }, [data.progress, data.reviews]);
  if (!recent.length) return null;
  return (
    <div>
      <div className="mb-1.5 px-3 text-[12.5px] text-mute">Сейчас изучаю</div>
      {recent.map((t) => {
        const active = pathname === `/t/${t.id}` || pathname.startsWith(`/l/${t.id}/`);
        return (
          <Link
            key={t.id}
            to={`/t/${t.id}`}
            className={cx("flex min-h-9 items-center gap-2.5 rounded-xl px-3 py-1.5 text-[13.5px] transition-colors", active ? "bg-raised text-ink" : "text-dim hover:bg-raised/60 hover:text-ink")}
          >
            <TrackIcon id={t.id} color={t.color} className="size-4 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block truncate">{t.title}</span>
              <span className="mt-1 flex gap-[2px]">
                {t.lessons.map((l) => {
                  const m = masteryOf(l.id, data);
                  return <span key={l.id} className="h-[3px] flex-1 rounded-full" style={{ background: m.heat === "none" ? "var(--color-line)" : heatColor(m), opacity: m.heat === "none" ? 1 : heatOpacity(m) }} />;
                })}
              </span>
            </span>
          </Link>
        );
      })}
      <Link to="/learn?tab=all" className="mt-1 flex h-9 items-center px-3 text-[13px] text-mute hover:text-ink">
        Все треки →
      </Link>
    </div>
  );
}

function TabBar() {
  const { pathname } = useLocation();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
      <div className="grid h-16 grid-cols-5">
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = isActiveSection(pathname, n);
          return (
            <Link key={n.to} to={n.to} className={cx("flex flex-col items-center justify-center gap-1 text-[11px] transition-colors", active ? "text-ink" : "text-mute")}>
              <Icon className="size-[22px]" strokeWidth={active ? 2.2 : 1.8} />
              {n.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/**
 * Шапка страницы. На телефоне внутренние страницы получают компактную панель с «назад»
 * вместо таб-бара; на десктопе — обычный заголовок.
 */
export function PageHeader({
  title,
  eyebrow,
  back,
  actions,
  children,
}: {
  title: ReactNode;
  eyebrow?: ReactNode;
  back?: string;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  const phone = useIsPhone();
  const navigate = useNavigate();
  if (phone && back) {
    return (
      <header className="sticky top-0 z-30 flex h-14 items-center gap-1 border-b border-line bg-bg/90 px-2 backdrop-blur-xl">
        <IconButton label="Назад" onClick={() => (history.length > 1 ? navigate(-1) : navigate(back))}>
          <ChevronLeft className="size-6" />
        </IconButton>
        <div className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink">{title}</div>
        {actions && <div className="flex items-center gap-1">{actions}</div>}
      </header>
    );
  }
  return (
    <header className="px-5 pb-2 pt-6 md:px-10 md:pt-10">
      {eyebrow && <div className="mb-1 text-[13.5px] text-mute">{eyebrow}</div>}
      <div className="flex items-start justify-between gap-4">
        <h1 className="text-balance text-[27px] font-semibold leading-tight tracking-[-0.02em] text-ink md:text-[32px]">{title}</h1>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  );
}
