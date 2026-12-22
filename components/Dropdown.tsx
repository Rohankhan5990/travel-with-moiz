"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type DropdownOption = { value: string; label: string; hint?: string; visual?: ReactNode };

/** A select with its own menu: arrow keys, Home, End, first letters, Enter and Escape all work. */
export function Dropdown({
  label,
  icon,
  options,
  value,
  onChange,
  columns = 1,
  align = "left",
}: {
  label: string;
  icon: ReactNode;
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  columns?: 1 | 2;
  align?: "left" | "right";
}) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const selected = Math.max(0, options.findIndex((option) => option.value === value));
  const [active, setActive] = useState(selected);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const show = () => {
    setActive(selected);
    setOpen(true);
  };
  const pick = (index: number) => {
    onChange(options[index].value);
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const { key } = event;
    if (!open) {
      if (key === "ArrowDown" || key === "ArrowUp") {
        event.preventDefault();
        show();
      }
      return;
    }
    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(last, active + columns),
      ArrowUp: Math.max(0, active - columns),
      Home: 0,
      End: last,
      ...(columns > 1 && { ArrowRight: Math.min(last, active + 1), ArrowLeft: Math.max(0, active - 1) }),
    };
    if (key in moves) {
      event.preventDefault();
      setActive(moves[key]);
    } else if (key === "Enter" || key === " ") {
      event.preventDefault();
      pick(active);
    } else if (key === "Escape") {
      event.preventDefault();
      setOpen(false);
    } else if (key === "Tab") {
      setOpen(false);
    } else if (key.length === 1) {
      const now = event.timeStamp;
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + key.toLowerCase(), at: now };
      const match = options.findIndex((option) => option.label.toLowerCase().startsWith(typed.current.text));
      if (match >= 0) setActive(match);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={cn(
          "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2 text-left transition-colors hover:bg-ice",
          open && "bg-ice",
        )}
      >
        <span className="text-signal [&>svg]:h-5 [&>svg]:w-5">{icon}</span>
        <span className="min-w-0 flex-1">
          <span id={`${id}-label`} className="block text-[0.8125rem] font-medium leading-tight text-ink-soft">
            {label}
          </span>
          <span id={`${id}-value`} className="block truncate font-bold leading-snug text-ink">
            {options[selected].label}
          </span>
        </span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-ink-soft transition-transform duration-200", open && "rotate-180")} aria-hidden />
      </button>

      <ul
        id={`${id}-list`}
        role="listbox"
        aria-labelledby={`${id}-label`}
        className={cn(
          "absolute bottom-full z-30 mb-4 grid gap-1 rounded-2xl bg-white p-2 shadow-[0_24px_60px_-16px_rgb(11_27_69/0.45),0_0_0_1px_rgb(11_27_69/0.06)] transition-[opacity,transform,visibility] duration-200 ease-out",
          columns === 2 ? "w-[30rem] grid-cols-2" : "w-64",
          align === "left" ? "left-0 origin-bottom-left" : "right-0 origin-bottom-right",
          open ? "visible scale-100 opacity-100" : "pointer-events-none invisible translate-y-2 scale-[0.97] opacity-0",
        )}
      >
        {options.map((option, index) => (
          <li
            key={option.value || "any"}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === selected}
            onPointerMove={() => active !== index && setActive(index)}
            onClick={() => pick(index)}
            className={cn("flex cursor-pointer items-center gap-3 rounded-xl p-2 text-ink transition-colors", index === active && "bg-ice")}
          >
            {option.visual}
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold leading-tight">{option.label}</span>
              {option.hint ? <span className="block text-[0.8125rem] leading-snug text-ink-soft">{option.hint}</span> : null}
            </span>
            {index === selected ? <Check className="mr-1 h-4 w-4 shrink-0 text-signal" strokeWidth={3} aria-hidden /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
