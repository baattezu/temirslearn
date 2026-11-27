import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "./cx";

export interface SelectOption<T extends string> {
  value: T;
  label: ReactNode;
}

/** Единый выпадающий список приложения (вместо нативного select). */
export function Select<T extends string>({
  value,
  onChange,
  options,
  className,
  icon,
}: {
  value: T;
  onChange: (v: T) => void;
  options: SelectOption<T>[];
  className?: string;
  icon?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const cur = options.find((o) => o.value === value);
  return (
    <div ref={ref} className={cx("relative min-w-0", className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 w-full min-w-0 items-center gap-2 rounded-lg border border-line bg-raised px-2.5 text-left text-[13.5px] text-ink hover:border-line-strong"
      >
        {icon}
        <span className="min-w-0 flex-1 truncate">{cur?.label ?? value}</span>
        <ChevronDown className={cx("size-3.5 shrink-0 text-mute transition-transform duration-200", open && "rotate-180")} />
      </button>
      {open && (
        <div role="listbox" className="anim-fade absolute left-0 top-[calc(100%+4px)] z-30 max-h-72 min-w-full overflow-y-auto rounded-xl border border-line-strong bg-raised py-1 shadow-xl">
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="option"
              aria-selected={o.value === value}
              onClick={() => {
                onChange(o.value);
                setOpen(false);
              }}
              className={cx("flex w-full items-center gap-2 whitespace-nowrap px-3 py-1.5 text-left text-[13.5px] hover:bg-line", o.value === value ? "text-ink" : "text-dim")}
            >
              <span className="flex-1">{o.label}</span>
              {o.value === value && <Check className="size-3.5 text-accent" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
