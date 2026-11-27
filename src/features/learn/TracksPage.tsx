import { ChevronRight, Search } from "lucide-react";
import { useState } from "react";
import { Link, Navigate } from "react-router";
import { Input } from "../../ui/Field";
import { useData } from "../../app/data";
import { GROUPS, trackById } from "../../content/catalog";
import { heatColor, heatOpacity, indexOf, masteryOf } from "../../lib/mastery";
import { TrackIcon } from "../../ui/TrackIcon";

/** Библиотека всех треков по группам, с поиском. Порядок групп — от «почему» к «как». */
export function TracksLibrary() {
  const data = useData();
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const match = (id: string) => {
    if (!needle) return true;
    const t = trackById(id)!;
    return t.title.toLowerCase().includes(needle) || t.blurb.toLowerCase().includes(needle) || t.lessons.some((l) => l.title.toLowerCase().includes(needle));
  };
  return (
    <div className="grid grid-cols-1 gap-8">
      <div className="relative md:max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-mute" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Тема, трек или урок" className="pl-10" />
      </div>
        {GROUPS.filter((g) => g.tracks.some(match)).map((g) => (
          <section key={g.id} className="min-w-0">
            <h2 className="mb-3 text-[15px] font-semibold text-ink">{g.title}</h2>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-3 xl:grid-cols-3">
              {g.tracks.filter(match).map((id) => {
                const t = trackById(id)!;
                const ready = t.lessons.filter((l) => l.ready).length;
                const idx = Math.round(indexOf(t.lessons, data) * 100);
                return (
                  <Link key={t.id} to={`/t/${t.id}`} className="group flex min-w-0 items-center gap-3.5 rounded-2xl border border-line bg-surface p-4 transition hover:border-line-strong">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-raised">
                      <TrackIcon id={t.id} color={ready ? t.color : "var(--color-mute)"} className="size-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium text-ink">{t.title}</span>
                        {idx > 0 && <span className="ml-auto font-mono text-[12px] text-dim">{idx}</span>}
                      </div>
                      <div className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-mute">{t.blurb}</div>
                      <div className="mt-2.5 flex gap-[3px]">
                        {t.lessons.map((l) => {
                          const m = masteryOf(l.id, data);
                          return (
                            <span
                              key={l.id}
                              className="h-1.5 flex-1 rounded-full"
                              style={{
                                background: !l.ready ? "transparent" : m.heat === "none" ? "var(--color-line)" : heatColor(m),
                                opacity: m.heat === "none" ? 1 : heatOpacity(m),
                                border: l.ready ? undefined : "1px dashed var(--color-line)",
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                    <ChevronRight className="size-4 shrink-0 text-mute transition group-hover:text-ink" />
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
    </div>
  );
}

export function TracksPage() {
  return <Navigate to="/learn?tab=all" replace />;
}
