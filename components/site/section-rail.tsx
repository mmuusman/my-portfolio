"use client";

import { homeSections, useActiveSection } from "@/lib/use-active-section";

/** A ruler down the edge of wide screens: where you are, and a jump to anywhere else. */
export function SectionRail() {
  const active = useActiveSection() || "top";
  return (
    <nav aria-label="Sections on this page" className="no-print fixed right-0 top-1/2 z-40 hidden -translate-y-1/2 xl:block">
      <ul>
        {homeSections.map((section) => {
          const current = section.id === active;
          return (
            <li key={section.id}>
              <a href={`#${section.id}`} aria-current={current ? "true" : undefined} className="group flex h-9 items-center justify-end gap-3 pl-6 pr-0">
                <span className={`rounded-md bg-(--veil) px-2 py-0.5 text-[13px] transition-opacity ${current ? "text-foreground opacity-0 min-[1600px]:opacity-100" : "text-muted opacity-0"} group-hover:opacity-100 group-focus-visible:opacity-100`}>{section.label}</span>
                <span className={`h-0.5 transition-all duration-300 ${current ? "w-9 bg-accent" : "w-4 bg-line-strong group-hover:w-7 group-hover:bg-foreground"}`} aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
