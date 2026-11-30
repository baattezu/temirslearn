import { ArrowRight, Check, ChevronDown, ChevronRight, Circle, FileCode2, RotateCcw, Terminal } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router";
import { PageHeader } from "../../app/Layout";
import { trackById } from "../../content/catalog";
import {
  CODE_LANGS,
  CODE_PROJECTS,
  LANG_LABEL,
  LANG_TRACK,
  LEVEL_LABEL,
  codeProjectById,
  type CodeLang,
  type CodeProject,
} from "../../content/code";
import { api } from "../../lib/api";
import { useApi, useIsPhone, useLocalStorage } from "../../lib/hooks";
import { Button } from "../../ui/Button";
import { Chip } from "../../ui/Chip";
import { cx } from "../../ui/cx";
import { Segmented } from "../../ui/Segmented";
import { Sheet } from "../../ui/Sheet";
import { ListSkeleton } from "../../ui/Skeleton";
import { TrackIcon } from "../../ui/TrackIcon";
import { Drill, type DrillMode, type DrillResult } from "./Drill";
import { chunks, lineCount, source } from "./sources";

export type TypingRow = { project: string; file: string; mode: DrillMode; reps: number; bestCpm: number; minErrors: number; lastAt: number };

const MODES: { value: DrillMode; label: string; hint: string }[] = [
  { value: "copy", label: "Перепечатка", hint: "Код виден, неверная клавиша не печатается." },
  { value: "recall", label: "По памяти", hint: "Смотришь кусок, прячешь и набираешь сам." },
  { value: "strict", label: "Без ошибок", hint: "Одна ошибка — кусок с начала." },
];

const LEVEL_TONE = { 1: "text-easy", 2: "text-medium", 3: "text-hard" } as const;

function doneFiles(rows: TypingRow[] | undefined, projectId: string) {
  return new Set((rows ?? []).filter((r) => r.project === projectId).map((r) => r.file));
}

const projectLines = (p: CodeProject) => p.files.reduce((n, f) => n + lineCount(source(p.id, f.path)), 0);

// ── Список проектов ───────────────────────────────────────

export function CodeList() {
  const { data: rows, loading } = useApi<TypingRow[]>("/typing");
  const [lang, setLang] = useLocalStorage<CodeLang | "all">("tl.code.lang", "all");
  const [sp, setSp] = useSearchParams();
  useEffect(() => {
    const q = sp.get("lang") as CodeLang | null;
    if (q && CODE_LANGS.includes(q)) {
      setLang(q);
      setSp({}, { replace: true });
    }
  }, [sp, setSp, setLang]);
  const shown = CODE_LANGS.filter((l) => lang === "all" || l === lang);

  return (
    <div className="pb-16">
      <PageHeader title="Набор кода" back="/practice">
        <p className="mt-2 max-w-2xl text-[15px] text-mute">
          Перепечатываешь настоящие проекты руками, файл за файлом. Каждый собирается и запускается — в конце команды для запуска.
        </p>
      </PageHeader>
      <div className="px-5 pt-3 md:hidden">
        <p className="text-[14px] leading-snug text-mute">Настоящие проекты руками, файл за файлом.</p>
      </div>

      <div className="max-w-3xl px-5 pt-5 md:px-10">
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
          <Chip active={lang === "all"} onClick={() => setLang("all")}>
            Все
          </Chip>
          {CODE_LANGS.map((l) => (
            <Chip key={l} active={lang === l} onClick={() => setLang(l)} icon={<TrackIcon id={l} className="size-3.5" />}>
              {LANG_LABEL[l]}
            </Chip>
          ))}
        </div>

        {loading && !rows ? (
          <div className="mt-6">
            <ListSkeleton rows={6} />
          </div>
        ) : (
          shown.map((l) => (
            <section key={l} className="mt-8">
              <h2 className="mb-3 flex items-center gap-2.5 text-[17px] font-semibold tracking-[-0.01em] text-ink">
                <TrackIcon id={l} className="size-5" />
                {LANG_LABEL[l]}
              </h2>
              <div className="overflow-hidden rounded-2xl border border-line">
                {CODE_PROJECTS.filter((p) => p.lang === l).map((p, i) => (
                  <ProjectRow key={p.id} p={p} done={doneFiles(rows, p.id)} zebra={i % 2 === 0} first={i === 0} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}

function ProjectRow({ p, done, zebra, first }: { p: CodeProject; done: Set<string>; zebra: boolean; first: boolean }) {
  const n = p.files.filter((f) => done.has(f.path)).length;
  const lines = useMemo(() => projectLines(p), [p]);
  const complete = n === p.files.length;
  return (
    <Link
      to={`/code/${p.id}`}
      className={cx("group flex items-start gap-3 px-4 py-3.5 hover:bg-raised", zebra ? "bg-surface" : "bg-bg", !first && "border-t border-line/60")}
    >
      {complete ? (
        <Check className="mt-0.5 size-4 shrink-0 text-easy" />
      ) : n > 0 ? (
        <Circle className="mt-0.5 size-4 shrink-0 text-medium" />
      ) : (
        <Circle className="mt-0.5 size-4 shrink-0 text-line-strong" />
      )}
      <div className="min-w-0 flex-1">
        <div className="text-[14.5px] font-medium text-ink">{p.title}</div>
        <div className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-mute">{p.summary}</div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5 pt-0.5">
        <span className={cx("text-[12.5px]", LEVEL_TONE[p.level])}>{LEVEL_LABEL[p.level]}</span>
        <span className="font-mono text-[11.5px] text-mute">
          {n > 0 ? `${n}/${p.files.length} · ` : ""}
          {lines} стр.
        </span>
      </div>
    </Link>
  );
}

// ── Проект ────────────────────────────────────────────────

type Phase = { kind: "typing" } | { kind: "chunk"; r: DrillResult } | { kind: "file"; r: DrillResult } | { kind: "project"; r: DrillResult };

const cpmOf = (r: DrillResult) => Math.round((r.chars * 60000) / Math.max(1, r.ms));

export function CodeProjectPage() {
  const { projectId = "" } = useParams();
  const project = codeProjectById(projectId);
  if (!project) return <Navigate to="/code" replace />;
  return <ProjectView key={project.id} project={project} />;
}

function ProjectView({ project }: { project: CodeProject }) {
  const phone = useIsPhone();
  const [sp, setSp] = useSearchParams();
  const { data: rows, reload } = useApi<TypingRow[]>("/typing");
  const done = useMemo(() => doneFiles(rows, project.id), [rows, project.id]);

  const [mode, setMode] = useLocalStorage<DrillMode>("tl.code.mode", "copy");
  const [autoIndent, setAutoIndent] = useLocalStorage("tl.code.indent", true);
  const [filesOpen, setFilesOpen] = useState(false);

  // без ?f= открываем первый ненабранный файл — один раз, когда пришёл прогресс
  const fParam = sp.get("f");
  useEffect(() => {
    if (rows && fParam === null) {
      const first = project.files.findIndex((f) => !done.has(f.path));
      setSp({ f: String(Math.max(0, first)) }, { replace: true });
    }
  }, [rows, fParam, project.files, done, setSp]);
  const ready = fParam !== null;
  const fileIdx = Math.min(project.files.length - 1, Math.max(0, Number(fParam ?? 0) || 0));
  const file = project.files[fileIdx];
  const parts = useMemo(() => chunks(source(project.id, file.path)), [project.id, file.path]);

  const [chunkIdx, setChunkIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>({ kind: "typing" });
  const [attempt, setAttempt] = useState(0);
  const acc = useRef<DrillResult>({ chars: 0, ms: 0, errors: 0 });
  const [saveErr, setSaveErr] = useState<string | null>(null);

  // смена файла или режима — начинаем файл заново
  useEffect(() => {
    setChunkIdx(0);
    setPhase({ kind: "typing" });
    acc.current = { chars: 0, ms: 0, errors: 0 };
  }, [file.path, mode, autoIndent]);

  const goFile = (i: number) => {
    setSp({ f: String(i) }, { replace: true });
    setFilesOpen(false);
  };

  const onChunkDone = useCallback(
    (r: DrillResult) => {
      const a = acc.current;
      acc.current = { chars: a.chars + r.chars, ms: a.ms + r.ms, errors: a.errors + r.errors };
      if (chunkIdx < parts.length - 1) {
        setPhase({ kind: "chunk", r });
        return;
      }
      const total = acc.current;
      const last = fileIdx === project.files.length - 1;
      setPhase({ kind: last ? "project" : "file", r: total });
      setSaveErr(null);
      api("/typing", { method: "POST", json: { project: project.id, file: file.path, mode, ...total } })
        .then(() => reload())
        .catch((e: Error) => setSaveErr(e.message));
    },
    [chunkIdx, parts.length, fileIdx, project.files.length, project.id, file.path, mode, reload],
  );

  const next = useCallback(() => {
    if (phase.kind === "chunk") {
      setChunkIdx((i) => i + 1);
      setPhase({ kind: "typing" });
    } else if (phase.kind === "file") {
      goFile(fileIdx + 1);
    }
  }, [phase.kind, fileIdx]);

  // Enter на экране результата — дальше
  useEffect(() => {
    if (phase.kind !== "chunk" && phase.kind !== "file") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        next();
      }
    };
    const t = setTimeout(() => window.addEventListener("keydown", onKey), 150);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [phase.kind, next]);

  const restartFile = () => {
    setChunkIdx(0);
    setPhase({ kind: "typing" });
    setAttempt((n) => n + 1);
    acc.current = { chars: 0, ms: 0, errors: 0 };
  };

  const best = (rows ?? []).find((r) => r.project === project.id && r.file === file.path && r.mode === mode);
  const theory = LANG_TRACK[project.lang] ? trackById(LANG_TRACK[project.lang]!) : undefined;

  const fileList = (
    <ol className="grid gap-0.5">
      {project.files.map((f, i) => (
        <li key={f.path}>
          <button
            type="button"
            onClick={() => goFile(i)}
            className={cx(
              "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left font-mono text-[12.5px] transition",
              i === fileIdx ? "bg-raised text-ink" : "text-dim hover:bg-raised/60 hover:text-ink",
            )}
          >
            {done.has(f.path) ? <Check className="size-3.5 shrink-0 text-easy" /> : <FileCode2 className="size-3.5 shrink-0 text-mute" />}
            <span className="min-w-0 truncate">{f.path}</span>
          </button>
        </li>
      ))}
    </ol>
  );

  const runBlock = (
    <div>
      <div className="mb-2 flex items-center gap-2 text-[13px] font-medium text-ink">
        <Terminal className="size-4 text-mute" /> Как запустить
      </div>
      <pre className="overflow-x-auto rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-[12px] leading-[1.7] text-dim">
        {project.run.map((c) => `$ ${c}`).join("\n")}
      </pre>
      {project.check && <p className="mt-2 text-[13px] leading-snug text-mute">{project.check}</p>}
    </div>
  );

  const header = (
    <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
      <div className="min-w-0 flex-1">
        <div className="truncate font-mono text-[14px] text-ink max-lg:hidden">{file.path}</div>
        {file.note && <div className="mt-0.5 text-[13px] leading-snug text-mute">{file.note}</div>}
      </div>
      {parts.length > 1 && (
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {parts.map((_, i) => (
              <span key={i} className={cx("h-1.5 w-4 rounded-full", i < chunkIdx || (i === chunkIdx && phase.kind !== "typing") ? "bg-accent" : i === chunkIdx ? "bg-accent/40" : "bg-line-strong")} />
            ))}
          </div>
          <span className="font-mono text-[12px] text-mute">
            {chunkIdx + 1}/{parts.length}
          </span>
        </div>
      )}
    </div>
  );

  return (
    <div className="pb-16">
      <PageHeader
        title={project.title}
        eyebrow={
          <span className="inline-flex items-center gap-1.5">
            <TrackIcon id={project.lang} className="size-3.5" /> {LANG_LABEL[project.lang]} · {LEVEL_LABEL[project.level]}
          </span>
        }
        back="/code"
      >
        <p className="mt-2 max-w-3xl text-[15px] text-mute">{project.summary}</p>
      </PageHeader>

      <div className="grid gap-8 px-5 pt-4 md:px-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
        {!phone && (
          <aside className="hidden min-w-0 lg:block">
            <div className="sticky top-6 grid gap-6">
              <div>
                <div className="mb-2 text-[13px] text-mute">
                  Файлы · {done.size}/{project.files.length}
                </div>
                {fileList}
              </div>
              {runBlock}
              {theory && (
                <Link to={`/t/${theory.id}`} className="inline-flex items-center gap-1.5 text-[13px] text-dim hover:text-ink">
                  Теория: {theory.title} <ChevronRight className="size-3.5" />
                </Link>
              )}
            </div>
          </aside>
        )}

        <main className="min-w-0 max-w-[960px]">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Segmented value={mode} onChange={setMode} options={MODES.map((m) => ({ value: m.value, label: m.label }))} size={phone ? "sm" : "md"} block={phone} />
            {!phone && (
              <Chip active={!autoIndent} onClick={() => setAutoIndent(!autoIndent)}>
                Отступы вручную
              </Chip>
            )}
          </div>
          <p className="-mt-2 mb-4 text-[12.5px] text-mute">
            {MODES.find((m) => m.value === mode)!.hint} Enter — перенос строки{autoIndent ? ", отступ ставится сам" : ", отступ набираешь пробелами или Tab"}.
          </p>

          {/* телефон: файл и запуск — в нижнем листе */}
          <button
            type="button"
            onClick={() => setFilesOpen(true)}
            className="mb-3 flex w-full items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-left lg:hidden"
          >
            <FileCode2 className="size-4 shrink-0 text-mute" />
            <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-ink">
              {fileIdx + 1}/{project.files.length} · {file.path}
            </span>
            <ChevronDown className="size-4 text-mute" />
          </button>
          <Sheet open={filesOpen} onClose={() => setFilesOpen(false)} title="Файлы проекта">
            <div className="grid gap-6 px-3 pb-6">
              {fileList}
              <div className="px-2">{runBlock}</div>
            </div>
          </Sheet>

          {!ready ? (
            <ListSkeleton rows={1} height={320} />
          ) : phase.kind === "typing" ? (
            <Drill
              key={`${file.path}:${chunkIdx}:${mode}:${autoIndent}:${attempt}`}
              text={parts[chunkIdx]}
              mode={mode}
              autoIndent={autoIndent}
              onDone={onChunkDone}
              header={header}
            />
          ) : (
            <>
              {header}
              <ResultCard
                phase={phase}
                best={best}
                saveErr={saveErr}
                onNext={next}
                onRestart={restartFile}
                nextFile={phase.kind === "file" ? project.files[fileIdx + 1]?.path : undefined}
              />
              {phase.kind === "project" && <div className="mt-6">{runBlock}</div>}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function ResultCard({
  phase,
  best,
  saveErr,
  onNext,
  onRestart,
  nextFile,
}: {
  phase: Exclude<Phase, { kind: "typing" }>;
  best?: TypingRow;
  saveErr: string | null;
  onNext: () => void;
  onRestart: () => void;
  nextFile?: string;
}) {
  const r = phase.r;
  const cpm = cpmOf(r);
  const accPct = r.chars + r.errors ? Math.round((r.chars / (r.chars + r.errors)) * 100) : 100;
  const title = phase.kind === "chunk" ? "Кусок набран" : phase.kind === "file" ? "Файл набран" : "Проект набран целиком";
  return (
    <div className="anim-pop rounded-2xl border border-line bg-surface p-5">
      <div className="text-[16px] font-semibold text-ink">{title}</div>
      <div className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
        <Stat value={cpm} label="зн/мин" />
        <Stat value={r.errors} label="ошибок" tone={r.errors ? "text-bad" : "text-easy"} />
        <Stat value={`${accPct}%`} label="точность" />
        <Stat value={`${Math.round(r.ms / 1000)} с`} label="время" />
      </div>
      {phase.kind !== "chunk" && best && (
        <p className="mt-3 text-[13px] text-mute">
          Лучшее в этом режиме: {best.bestCpm} зн/мин, минимум ошибок {best.minErrors}, подходов {best.reps}.
        </p>
      )}
      {saveErr && <p className="mt-2 text-[13px] text-bad">Не сохранилось: {saveErr}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        {phase.kind !== "project" && (
          <Button variant="primary" icon={<ArrowRight className="size-4" />} onClick={onNext}>
            {phase.kind === "chunk" ? "Дальше" : `Следующий файл${nextFile ? `: ${nextFile.split("/").pop()}` : ""}`}
          </Button>
        )}
        <Button icon={<RotateCcw className="size-4" />} onClick={onRestart}>
          Файл заново
        </Button>
      </div>
      {phase.kind !== "project" && <p className="mt-2 text-[12px] text-mute max-md:hidden">Enter — дальше</p>}
    </div>
  );
}

function Stat({ value, label, tone }: { value: string | number; label: string; tone?: string }) {
  return (
    <div>
      <div className={cx("font-mono text-[22px] leading-none", tone ?? "text-ink")}>{value}</div>
      <div className="mt-1 text-[12.5px] text-mute">{label}</div>
    </div>
  );
}
