"use client";

import { Award, BriefcaseBusiness, GraduationCap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { anchor, Stage } from "@/components/world/stage";
import { milestones, type MilestoneKind } from "@/data/timeline";

const ICON: Record<MilestoneKind, typeof Award> = { work: BriefcaseBusiness, education: GraduationCap, certification: Award };
const KIND: Record<MilestoneKind, string> = { work: "Work", education: "Education", certification: "Certification" };
const items = milestones.map(({ id, kind }) => ({ id, kind }));
const year = (period: string) => period.match(/\d{4}/)?.[0] ?? "";

function HelixStill({ active }: { active: number }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
      <path d="M50 4 V96" stroke="var(--line-strong)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <path d={`M50 4 V${8 + (active * 84) / (items.length - 1)}`} stroke="var(--accent)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Dates from data/experience.ts on a helix that turns as you read down the list. */
export function TimelineBoard({ layer = "page" }: { layer?: "page" | "overlay" }) {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  // The entry nearest the middle of the screen is the active one. Scrolling is never taken over.
  useEffect(() => {
    if (layer === "overlay") return;
    const rows = [...list.current!.children] as HTMLElement[];
    const update = () => {
      const middle = window.innerHeight * 0.5;
      let best = 0;
      let distance = Infinity;
      rows.forEach((row, i) => {
        const rect = row.getBoundingClientRect();
        const gap = Math.abs(rect.top + Math.min(rect.height / 2, 90) - middle);
        if (gap < distance) [best, distance] = [i, gap];
      });
      setActive(best);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [layer]);

  const goTo = (index: number) => {
    setActive(index);
    if (layer === "page") list.current?.children[index]?.scrollIntoView({ block: "center" });
  };

  const stage = (
    <Stage scene="timeline" layer={layer} formation="helix" state={{ items, active }} still={<HelixStill active={active} />} className={layer === "overlay" ? "h-full cursor-grab" : "stage-fade h-[min(44rem,82svh)] cursor-grab"}>
      {milestones.map((item, i) => (
        <button
          key={item.id}
          type="button"
          {...anchor(`t:${item.id}`, 50, 8 + (i * 84) / (milestones.length - 1))}
          aria-label={`${item.title}, ${item.period}`}
          aria-current={i === active ? "true" : undefined}
          className={`node-label tabular-nums ${Math.abs(i - active) > 2 ? "invisible" : Math.abs(i - active) > 1 ? "opacity-40" : ""}`}
          onClick={() => goTo(i)}
        >
          {year(item.period)}
        </button>
      ))}
    </Stage>
  );

  if (layer === "overlay") {
    const item = milestones[active];
    return (
      <div className="relative h-full">
        {stage}
        <div className="panel absolute inset-x-4 bottom-20 mx-auto max-w-md p-5 text-center" aria-live="polite">
          <p className="title text-xl">{item.title}</p>
          <p className="mt-1 text-accent">{item.place}</p>
          <p className="mt-1 text-sm text-muted">{item.period}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-x-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="max-lg:hidden lg:sticky lg:top-20 lg:self-start">{stage}</div>
      <ol ref={list} className="space-y-14 py-6 lg:py-[22vh]">
        {milestones.map((item, i) => {
          const Icon = ICON[item.kind];
          return (
            <li key={item.id} className={`transition-opacity duration-500 ${i === active ? "" : "lg:opacity-70"}`}>
              <p className="flex items-center gap-2.5 text-sm text-muted">
                <Icon className="size-4 text-accent" aria-hidden="true" />
                {KIND[item.kind]}, {item.period}
                {item.status ? ` (${item.status.toLowerCase()})` : ""}
              </p>
              <h3 className="title mt-2 text-2xl">{item.title}</h3>
              <p className="mt-1 text-accent">{item.place}</p>
              {item.points ? (
                <ul className="mt-4 space-y-2">
                  {item.points.map((point) => (
                    <li key={point} className="border-l border-line-strong pl-4 leading-7 text-muted">
                      {point}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
