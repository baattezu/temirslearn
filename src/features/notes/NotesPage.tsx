import { ArrowUpRight, BookOpen, ChevronRight, FileText, Folder, FolderOpen, Link2, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { PageHeader } from "../../app/Layout";
import { lessonById, trackById } from "../../content/catalog";
import { api } from "../../lib/api";
import { ago } from "../../lib/format";
import { useApi, useIsPhone, useLocalStorage } from "../../lib/hooks";
import { Button, IconButton } from "../../ui/Button";
import { cx } from "../../ui/cx";
import { Input } from "../../ui/Field";
import { Sheet } from "../../ui/Sheet";
import { ListSkeleton } from "../../ui/Skeleton";
import { TrackIcon } from "../../ui/TrackIcon";
import { NoteEditor, type Note } from "./NoteEditor";

// Заметки как маленькое хранилище Obsidian: слева дерево папок, в центре редактор,
// справа связи — [[ссылки]] из заметки, обратные ссылки и граф соседей.

const WIKI = /\[\[([^\]\n]+)\]\]/g;
const linksOf = (body: string) => [...new Set([...body.matchAll(WIKI)].map((m) => m[1].trim()))];
const norm = (s: string) => s.trim().toLowerCase();

interface FolderT {
  id: string;
  title: string;
  icon?: React.ReactNode;
  notes: Note[];
}

function useFolders(notes: Note[]): FolderT[] {
  return useMemo(() => {
    const own = notes.filter((n) => !n.lesson_id);
    const byTrack = new Map<string, Note[]>();
    for (const n of notes.filter((x) => x.lesson_id)) {
      const t = n.lesson_id!.split("/")[0];
      byTrack.set(t, [...(byTrack.get(t) ?? []), n]);
    }
    const out: FolderT[] = [{ id: "own", title: "Мои заметки", notes: own }];
    for (const [t, ns] of byTrack) {
      const tr = trackById(t);
      out.push({ id: t, title: tr?.title ?? t, icon: tr ? <TrackIcon id={tr.id} color={tr.color} className="size-3.5 shrink-0" /> : undefined, notes: ns });
    }
    return out;
  }, [notes]);
}

export function NotesPage() {
  const phone = useIsPhone();
  const [q, setQ] = useState("");
  const { data, setData, loading } = useApi<Note[]>("/notes");
  const notes = data ?? [];
  const [openId, setOpenId] = useState<string | "new" | null>(null);

  // на десктопе сразу открыта последняя заметка — как в Obsidian
  useEffect(() => {
    if (!phone && openId === null && notes.length) setOpenId(notes[0].id);
  }, [phone, notes.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const needle = norm(q);
  const shown = needle ? notes.filter((n) => norm(n.title).includes(needle) || norm(n.body).includes(needle)) : notes;
  const folders = useFolders(shown);
  const open = openId && openId !== "new" ? notes.find((n) => n.id === openId) ?? null : null;

  const upsert = (n: Note) =>
    setData((prev) => {
      const rest = (prev ?? []).filter((x) => x.id !== n.id);
      return [n, ...rest].sort((a, b) => b.updated_at - a.updated_at);
    });

  const remove = async (id: string) => {
    await api(`/notes/${id}`, { method: "DELETE" });
    setData((prev) => (prev ?? []).filter((n) => n.id !== id));
    setOpenId(null);
  };

  /** [[Название]] → открыть заметку, а если её нет — создать. */
  const follow = async (title: string) => {
    const hit = notes.find((n) => norm(n.title) === norm(title));
    if (hit) return setOpenId(hit.id);
    const created = await api<Note>("/notes", { method: "POST", json: { lesson_id: null, title, body: `# ${title}\n\n` } });
    upsert(created);
    setOpenId(created.id);
  };

  const editor = (
    <NoteEditor
      key={openId ?? "none"}
      note={open}
      onSaved={(n) => {
        upsert(n);
        if (openId === "new") setOpenId(n.id);
      }}
      onWikiLink={(t) => void follow(t)}
      placeholder={"# Заголовок\n\nСвязать с другой заметкой: [[Название]]"}
    />
  );

  const explorer = (
    <div className="flex min-h-0 flex-col">
      <div className="flex items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mute" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск" className="h-9 rounded-lg pl-9 text-[13.5px]" />
        </div>
        <IconButton label="Новая заметка" onClick={() => setOpenId("new")}>
          <Plus className="size-4" />
        </IconButton>
      </div>
      <div className="mt-3 min-h-0 flex-1 overflow-y-auto pb-4">
        {loading && !data ? (
          <ListSkeleton rows={6} height={30} />
        ) : (
          folders.map((f) => <FolderNode key={f.id} folder={f} activeId={openId} onOpen={setOpenId} forceOpen={!!needle} />)
        )}
        {!loading && !notes.length && (
          <p className="mt-2 px-2 text-[13px] leading-relaxed text-mute">Конспекты уроков появятся здесь сами — по папке на трек. Свою заметку создай плюсом.</p>
        )}
      </div>
    </div>
  );

  if (phone)
    return (
      <div className="pb-12">
        <PageHeader
          title="Заметки"
          actions={
            <Button variant="primary" size="sm" icon={<Plus className="size-4" />} onClick={() => setOpenId("new")}>
              Новая
            </Button>
          }
        />
        <div className="px-5 pt-1">{explorer}</div>
        <Sheet
          open={!!openId}
          onClose={() => setOpenId(null)}
          title={open?.title ?? "Новая заметка"}
          tall
          footer={
            open ? (
              <Button variant="danger" size="sm" icon={<Trash2 className="size-4" />} onClick={() => remove(open.id)}>
                Удалить
              </Button>
            ) : undefined
          }
        >
          <div className="flex h-full flex-col pt-1">
            <div className="min-h-0 flex-1">{editor}</div>
            {open && <LinksPanel note={open} notes={notes} onOpen={setOpenId} onFollow={follow} compact />}
          </div>
        </Sheet>
      </div>
    );

  return (
    <div className="grid h-dvh grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_270px]">
      <aside className="flex min-h-0 flex-col border-r border-line px-3 pt-5">
        <div className="mb-3 flex items-baseline justify-between px-1">
          <h1 className="text-[17px] font-semibold tracking-[-0.01em] text-ink">Заметки</h1>
          <span className="font-mono text-[12px] text-mute">{notes.length}</span>
        </div>
        {explorer}
      </aside>

      <section className="flex min-h-0 flex-col px-6 pb-5 pt-5">
        {openId ? (
          <>
            <div className="mb-3 flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[20px] font-semibold tracking-[-0.01em] text-ink">{open?.title ?? "Новая заметка"}</div>
                <div className="mt-0.5 flex items-center gap-3 text-[12.5px] text-mute">
                  {open && <span>изменена {ago(open.updated_at)}</span>}
                  {open?.lesson_id && lessonById(open.lesson_id) && (
                    <Link to={`/l/${open.lesson_id}`} className="flex items-center gap-1 text-blue hover:underline">
                      <BookOpen className="size-3.5" /> {lessonById(open.lesson_id)!.title}
                    </Link>
                  )}
                </div>
              </div>
              {open && (
                <IconButton label="Удалить" onClick={() => remove(open.id)}>
                  <Trash2 className="size-4" />
                </IconButton>
              )}
            </div>
            <div className="min-h-0 flex-1">{editor}</div>
          </>
        ) : (
          <div className="m-auto max-w-sm text-center">
            <FileText className="mx-auto size-8 text-mute" strokeWidth={1.5} />
            <div className="mt-3 font-medium text-ink">Выбери заметку слева</div>
            <p className="mt-1 text-[13.5px] leading-relaxed text-mute">
              Или создай новую. Пиши <span className="font-mono text-violet">[[Название]]</span>, чтобы связать заметки — связи появятся справа и в графе.
            </p>
            <Button variant="primary" className="mt-4" icon={<Plus className="size-4" />} onClick={() => setOpenId("new")}>
              Новая заметка
            </Button>
          </div>
        )}
      </section>

      <aside className="hidden min-h-0 min-w-0 overflow-y-auto overflow-x-hidden border-l border-line px-4 pt-5 xl:block">
        {open ? <LinksPanel note={open} notes={notes} onOpen={setOpenId} onFollow={follow} /> : <GraphAll notes={notes} onOpen={setOpenId} />}
      </aside>
    </div>
  );
}

function FolderNode({ folder, activeId, onOpen, forceOpen }: { folder: FolderT; activeId: string | null; onOpen: (id: string) => void; forceOpen: boolean }) {
  const [closed, setClosed] = useLocalStorage<Record<string, boolean>>("tl.notes.closed", {});
  const isOpen = forceOpen || !closed[folder.id];
  if (!folder.notes.length && folder.id !== "own") return null;
  return (
    <div className="mb-1">
      <button
        type="button"
        onClick={() => setClosed({ ...closed, [folder.id]: isOpen })}
        className="flex h-8 w-full items-center gap-1.5 rounded-lg px-1.5 text-left text-[13.5px] text-dim hover:bg-raised hover:text-ink"
      >
        <ChevronRight className={cx("size-3.5 shrink-0 text-mute transition-transform duration-200", isOpen && "rotate-90")} />
        {folder.icon ?? (isOpen ? <FolderOpen className="size-3.5 shrink-0 text-mute" /> : <Folder className="size-3.5 shrink-0 text-mute" />)}
        <span className="min-w-0 flex-1 truncate">{folder.title}</span>
        <span className="font-mono text-[11px] text-mute">{folder.notes.length}</span>
      </button>
      <div className="expand" data-open={isOpen} inert={!isOpen}>
        <div>
          <div className="ml-[13px] border-l border-line pl-2">
            {folder.notes.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onOpen(n.id)}
                className={cx("flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-[13.5px]", activeId === n.id ? "bg-raised text-ink" : "text-dim hover:bg-raised/60 hover:text-ink")}
              >
                <FileText className="size-3.5 shrink-0 text-mute" />
                <span className="min-w-0 flex-1 truncate">{n.title}</span>
              </button>
            ))}
            {!folder.notes.length && <div className="px-2 py-1.5 text-[12.5px] text-mute">пусто</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function LinksPanel({ note, notes, onOpen, onFollow, compact }: { note: Note; notes: Note[]; onOpen: (id: string) => void; onFollow: (t: string) => void; compact?: boolean }) {
  const out = linksOf(note.body);
  const back = notes.filter((n) => n.id !== note.id && linksOf(n.body).some((t) => norm(t) === norm(note.title)));
  const exists = (t: string) => notes.find((n) => norm(n.title) === norm(t));
  const neighbours = [...out.map((t) => exists(t)).filter((n): n is Note => !!n), ...back].filter((n, i, a) => a.findIndex((x) => x.id === n.id) === i);
  return (
    <div className={cx("grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6", compact && "mt-3 border-t border-line pt-3")}>
      {!compact && <MiniGraph center={note} neighbours={neighbours} onOpen={onOpen} />}
      <section>
        <h3 className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-dim">
          <Link2 className="size-3.5" /> Ссылки из заметки <span className="font-mono text-mute">{out.length}</span>
        </h3>
        {out.length ? (
          out.map((t) => {
            const hit = exists(t);
            return (
              <button key={t} type="button" onClick={() => onFollow(t)} className="flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-[13.5px] hover:bg-raised">
                <span className={cx("min-w-0 flex-1 truncate", hit ? "text-violet" : "text-mute")}>{t}</span>
                {!hit && <span className="text-[11.5px] text-mute">создать</span>}
              </button>
            );
          })
        ) : (
          <p className="px-2 text-[12.5px] text-mute">
            Напиши <span className="font-mono text-violet">[[Название]]</span> в тексте.
          </p>
        )}
      </section>
      <section>
        <h3 className="mb-1.5 flex items-center gap-1.5 text-[13px] font-medium text-dim">
          <ArrowUpRight className="size-3.5 rotate-180" /> Обратные ссылки <span className="font-mono text-mute">{back.length}</span>
        </h3>
        {back.length ? (
          back.map((n) => (
            <button key={n.id} type="button" onClick={() => onOpen(n.id)} className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-raised">
              <span className="block truncate text-[13.5px] text-ink">{n.title}</span>
              <span className="block truncate text-[12px] text-mute">{snippet(n.body, note.title)}</span>
            </button>
          ))
        ) : (
          <p className="px-2 text-[12.5px] text-mute">Сюда пока никто не ссылается.</p>
        )}
      </section>
    </div>
  );
}

function snippet(body: string, title: string) {
  const i = body.toLowerCase().indexOf(`[[${title.toLowerCase()}`);
  return body.slice(Math.max(0, i - 30), i + title.length + 40).replace(/\s+/g, " ").trim();
}

/** Граф соседей текущей заметки: центр и связи по кругу. */
function MiniGraph({ center, neighbours, onOpen }: { center: Note; neighbours: Note[]; onOpen: (id: string) => void }) {
  const W = 236;
  const H = 180;
  const n = neighbours.length;
  const pts = neighbours.map((x, i) => {
    const a = (i / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2;
    return { x: W / 2 + Math.cos(a) * 78, y: H / 2 + Math.sin(a) * 62, note: x };
  });
  return (
    <section>
      <h3 className="mb-1.5 text-[13px] font-medium text-dim">Граф</h3>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-surface">
        {pts.map((p) => (
          <line key={p.note.id} x1={W / 2} y1={H / 2} x2={p.x} y2={p.y} stroke="var(--color-line-strong)" strokeWidth={1} />
        ))}
        {pts.map((p) => (
          <g key={p.note.id} className="cursor-pointer" onClick={() => onOpen(p.note.id)}>
            <circle cx={p.x} cy={p.y} r={5} fill="var(--color-dim)" className="transition-[r] hover:fill-ink" />
            <text x={p.x} y={p.y + 16} textAnchor="middle" fontSize={9.5} fill="var(--color-mute)">
              {p.note.title.slice(0, 18)}
            </text>
          </g>
        ))}
        <circle cx={W / 2} cy={H / 2} r={7} fill="var(--color-violet)" />
        <text x={W / 2} y={H / 2 + 19} textAnchor="middle" fontSize={10} fill="var(--color-ink)">
          {center.title.slice(0, 22)}
        </text>
        {!n && (
          <text x={W / 2} y={24} textAnchor="middle" fontSize={10} fill="var(--color-mute)">
            связей пока нет
          </text>
        )}
      </svg>
    </section>
  );
}

/** Без открытой заметки — общий граф хранилища. */
function GraphAll({ notes, onOpen }: { notes: Note[]; onOpen: (id: string) => void }) {
  if (!notes.length) return <p className="text-[13px] leading-relaxed text-mute">Здесь появится граф: заметки — точки, [[ссылки]] между ними — линии.</p>;
  const W = 236;
  const H = 236;
  const list = notes.slice(0, 40);
  const pos = new Map(
    list.map((n, i) => {
      const a = i * 2.399963; // золотой угол — равномерное облако
      const r = 14 + Math.sqrt(i) * 15;
      return [n.id, { x: W / 2 + Math.cos(a) * r, y: H / 2 + Math.sin(a) * r }] as const;
    }),
  );
  const edges = list.flatMap((n) =>
    linksOf(n.body)
      .map((t) => list.find((m) => norm(m.title) === norm(t)))
      .filter((m): m is Note => !!m)
      .map((m) => [n.id, m.id] as const),
  );
  return (
    <section>
      <h3 className="mb-1.5 text-[13px] font-medium text-dim">Граф хранилища</h3>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-surface">
        {edges.map(([a, b]) => (
          <line key={a + b} x1={pos.get(a)!.x} y1={pos.get(a)!.y} x2={pos.get(b)!.x} y2={pos.get(b)!.y} stroke="var(--color-line-strong)" />
        ))}
        {list.map((n) => (
          <circle key={n.id} cx={pos.get(n.id)!.x} cy={pos.get(n.id)!.y} r={n.lesson_id ? 3.5 : 4.5} fill={n.lesson_id ? "var(--color-blue)" : "var(--color-violet)"} className="cursor-pointer" onClick={() => onOpen(n.id)}>
            <title>{n.title}</title>
          </circle>
        ))}
      </svg>
      <p className="mt-2 text-[12px] text-mute">Синие — конспекты уроков, фиолетовые — свои заметки.</p>
    </section>
  );
}
