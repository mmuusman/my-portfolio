"use client";

import { useRef, type KeyboardEvent } from "react";

type Props<T extends string> = {
  label: string;
  items: { id: T; name: string }[];
  value: T;
  onChange: (id: T) => void;
  /** Prefix for tab ids. The panel is `${name}-panel` and is labelled by `${name}-tab-${value}`. */
  name: string;
  className?: string;
};

/** One tab stop for the whole row. Arrow keys, Home and End move between tabs. */
export function Tabs<T extends string>({ label, items, value, onChange, name, className = "flex flex-wrap gap-2" }: Props<T>) {
  const row = useRef<HTMLDivElement>(null);
  const onKeyDown = (event: KeyboardEvent) => {
    const at = items.findIndex((item) => item.id === value);
    const steps: Record<string, number> = { ArrowRight: at + 1, ArrowLeft: at - 1 + items.length, Home: 0, End: items.length - 1 };
    if (!(event.key in steps)) return;
    event.preventDefault();
    const next = steps[event.key] % items.length;
    onChange(items[next].id);
    (row.current?.children[next] as HTMLElement | undefined)?.focus();
  };
  return (
    <div ref={row} role="tablist" aria-label={label} className={className} onKeyDown={onKeyDown}>
      {items.map((item) => (
        <button key={item.id} type="button" role="tab" id={`${name}-tab-${item.id}`} aria-controls={`${name}-panel`} aria-selected={item.id === value} tabIndex={item.id === value ? 0 : -1} className="choice" onClick={() => onChange(item.id)}>
          {item.name}
        </button>
      ))}
    </div>
  );
}

/** The panel that belongs to `Tabs` with the same name. */
export const tabPanel = (name: string, value: string) => ({ role: "tabpanel", id: `${name}-panel`, "aria-labelledby": `${name}-tab-${value}`, tabIndex: 0 }) as const;
