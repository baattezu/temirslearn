import { Eye, Keyboard } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "../../ui/Button";
import { cx } from "../../ui/cx";

export type DrillMode = "copy" | "recall" | "strict";
export type DrillResult = { chars: number; ms: number; errors: number };

// Тренажёр набора одного куска кода.
// Неверная клавиша не двигает курсор: исправлять нечего, надо нажать правильную.
// copy — код виден целиком; recall — смотришь, прячешь, набираешь по памяти;
// strict — как copy, но любая ошибка отправляет в начало куска.

type State = {
  pos: number;
  typed: number; // символов набрано руками (без автоотступа)
  errors: number;
  streak: number; // ошибок подряд — в recall после трёх показываем следующее слово
  startedAt: number | null;
  flash: number; // счётчик для анимации ошибки
  resets: number;
};

const fresh = (): State => ({ pos: 0, typed: 0, errors: 0, streak: 0, startedAt: null, flash: 0, resets: 0 });
const isWs = (c: string | undefined) => c === " " || c === "\t";

function skipIndent(text: string, pos: number) {
  while (isWs(text[pos])) pos++;
  return pos;
}

export function Drill({
  text,
  mode,
  autoIndent,
  onDone,
  header,
}: {
  text: string;
  mode: DrillMode;
  autoIndent: boolean;
  onDone: (r: DrillResult) => void;
  header?: ReactNode;
}) {
  const startPos = autoIndent ? skipIndent(text, 0) : 0;
  const [st, setSt] = useState<State>(() => ({ ...fresh(), pos: startPos }));
  const [hidden, setHidden] = useState(mode !== "recall"); // recall: сначала смотрим
  const [peek, setPeek] = useState(false);
  const [focused, setFocused] = useState(false);
  const [now, setNow] = useState(Date.now());
  const input = useRef<HTMLTextAreaElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);
  const done = useRef(false);

  const lines = useMemo(() => {
    const out: { text: string; start: number }[] = [];
    let start = 0;
    for (const l of text.split("\n")) {
      out.push({ text: l, start });
      start += l.length + 1;
    }
    return out;
  }, [text]);

  const memorizing = mode === "recall" && !hidden;
  const finished = st.pos >= text.length;

  // живой счётчик скорости
  useEffect(() => {
    if (!st.startedAt || finished) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [st.startedAt, finished]);

  useEffect(() => {
    if (finished && !done.current) {
      done.current = true;
      onDone({ chars: st.typed, ms: Math.max(1, Date.now() - (st.startedAt ?? Date.now())), errors: st.errors });
    }
  }, [finished, st, onDone]);

  useLayoutEffect(() => {
    cursor.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [st.pos]);

  useEffect(() => {
    if (!memorizing) {
      input.current?.focus({ preventScroll: true });
      return;
    }
    // запомнил — Enter прячет кусок
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        setHidden(true);
      }
    };
    const t = setTimeout(() => window.addEventListener("keydown", onKey), 200);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [memorizing]);

  const press = (key: string) => {
    if (memorizing) return;
    setSt((s) => {
      if (s.pos >= text.length) return s;
      const expected = text[s.pos];
      const startedAt = s.startedAt ?? Date.now();
      let pos = s.pos;
      let typed = s.typed;

      if (key === "\t") {
        if (!isWs(expected)) return miss(s, startedAt);
        pos = skipIndent(text, pos);
        typed += 1;
      } else if (key === expected) {
        pos += 1;
        typed += 1;
        if (key === "\n" && autoIndent) pos = skipIndent(text, pos);
      } else {
        return miss(s, startedAt);
      }
      return { ...s, pos, typed, streak: 0, startedAt };
    });
  };

  const miss = (s: State, startedAt: number): State => {
    if (mode === "strict") {
      return { ...fresh(), pos: startPos, errors: s.errors + 1, flash: s.flash + 1, resets: s.resets + 1, startedAt };
    }
    return { ...s, errors: s.errors + 1, streak: s.streak + 1, flash: s.flash + 1, startedAt };
  };

  const elapsed = st.startedAt ? Math.max(1, now - st.startedAt) : 0;
  const cpm = elapsed > 2000 ? Math.round((st.typed * 60000) / elapsed) : null;
  const acc = st.typed + st.errors ? Math.round((st.typed / (st.typed + st.errors)) * 100) : 100;

  // в recall после трёх ошибок подряд или по кнопке видно следующее слово
  const hintEnd = useMemo(() => {
    if (mode !== "recall" || !hidden) return st.pos;
    if (!(peek || st.streak >= 3)) return st.pos;
    let e = st.pos;
    while (e < text.length && text[e] === " ") e++;
    while (e < text.length && !/\s/.test(text[e])) e++;
    return e;
  }, [mode, hidden, peek, st.streak, st.pos, text]);

  useEffect(() => setPeek(false), [st.pos]);

  const showAll = mode !== "recall" || memorizing || finished;

  return (
    <div className="min-w-0">
      {header}
      <div
        onClick={() => input.current?.focus({ preventScroll: true })}
        className={cx(
          "relative overflow-hidden rounded-2xl border bg-surface transition-colors",
          focused && !memorizing ? "border-line-strong" : "border-line",
        )}
      >
        <div className="flex items-center gap-4 border-b border-line px-4 py-2 font-mono text-[12.5px] text-mute">
          <span>
            <span className="text-ink">{cpm ?? "—"}</span> зн/мин
          </span>
          <span>
            <span className={cx(st.errors ? "text-bad" : "text-ink")}>{st.errors}</span> ош.
          </span>
          <span>
            <span className="text-ink">{acc}</span>%
          </span>
          {mode === "strict" && st.resets > 0 && <span>заново ×{st.resets}</span>}
          <span className="ml-auto">{Math.min(100, Math.round((st.pos / Math.max(1, text.length)) * 100))}%</span>
        </div>

        {memorizing && (
          <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-2.5">
            <span className="text-[13px] text-mute">Запомни кусок — потом он исчезнет. Enter — спрятать.</span>
            <Button variant="primary" size="sm" className="ml-auto" icon={<Keyboard className="size-4" />} onClick={() => setHidden(true)}>
              Спрятать и набрать
            </Button>
          </div>
        )}
        {st.flash > 0 && <span key={st.flash} aria-hidden className="drill-flash pointer-events-none absolute inset-0 z-10 rounded-2xl" />}
        <pre className="max-h-[62dvh] overflow-auto px-4 py-3 font-mono text-[13px] leading-[1.7] md:text-[14px]">
          {lines.map((l, i) => {
            const end = l.start + l.text.length; // позиция '\n'
            const before = Math.max(0, Math.min(l.text.length, st.pos - l.start));
            const here = st.pos >= l.start && st.pos <= end;
            const past = st.pos > end;
            if (!showAll && !past && !here) return null;
            return (
              <div key={i} className="min-h-[1.7em] whitespace-pre">
                <span className="text-ink">{l.text.slice(0, before)}</span>
                {here && !finished && (
                  <>
                    <span ref={cursor} className={cx("drill-caret relative", focused ? "" : "opacity-50")}>
                      {st.pos === end ? (
                        <span className="text-mute/70">↵</span>
                      ) : (
                        <span className={cx(showAll || hintEnd > st.pos ? "text-dim" : "text-transparent")}>
                          {l.text[before] === "\t" ? "\t" : l.text[before]}
                        </span>
                      )}
                    </span>
                    {showAll ? (
                      <span className={memorizing ? "text-dim" : "text-mute/60"}>{l.text.slice(before + 1)}</span>
                    ) : (
                      <span className="text-accent/70">{text.slice(st.pos + 1, Math.min(hintEnd, end))}</span>
                    )}
                  </>
                )}
                {!here && !past && <span className={memorizing ? "text-dim" : "text-mute/60"}>{l.text}</span>}
              </div>
            );
          })}
        </pre>

        {mode === "recall" && hidden && !finished && (
          <div className="flex items-center gap-3 border-t border-line px-4 py-2">
            <span className="text-[12.5px] text-mute">Три ошибки подряд — покажу следующее слово.</span>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setPeek(true)}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12.5px] text-dim hover:bg-raised hover:text-ink"
            >
              <Eye className="size-3.5" /> Подсмотреть слово
            </button>
          </div>
        )}

        {!focused && !memorizing && !finished && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            <span className="rounded-full border border-line bg-raised px-3 py-1 text-[12.5px] text-dim shadow-lg">Нажми на код и печатай</span>
          </div>
        )}

        <textarea
          ref={input}
          aria-label="Ввод кода"
          className="absolute left-0 top-0 h-px w-px opacity-0"
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            if (e.key === "Enter") {
              e.preventDefault();
              press("\n");
            } else if (e.key === "Tab") {
              e.preventDefault();
              press("\t");
            } else if (e.key === "Backspace") {
              e.preventDefault(); // стирать нечего: неверный символ не печатается
            }
          }}
          onInput={(e) => {
            const v = e.currentTarget.value;
            e.currentTarget.value = "";
            for (const ch of v) press(ch === "\r" ? "\n" : ch);
          }}
          onPaste={(e) => e.preventDefault()}
        />
      </div>
    </div>
  );
}
