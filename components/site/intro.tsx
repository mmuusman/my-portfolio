"use client";

import { useEffect, useRef } from "react";
import { MARK } from "@/components/brand/mark";

/**
 * The mark assembles, its core lights, and an aperture opens onto the page.
 * Pure CSS over content that is already readable. Plays once per visit, ends on
 * any key, click or scroll, and never shows with reduced motion.
 */
export function Intro() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finish = () => {
      if (ref.current) ref.current.dataset.done = "true";
      try {
        sessionStorage.setItem("mmu-intro", "1");
      } catch {
        /* the intro simply plays again next time */
      }
    };
    const timer = window.setTimeout(finish, 2400);
    const events = ["keydown", "pointerdown", "wheel", "touchstart"] as const;
    events.forEach((name) => window.addEventListener(name, finish, { once: true, passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, finish));
    };
  }, []);

  return (
    <div ref={ref} className="intro no-print">
      <svg viewBox="-40 -40 144 144" className="w-[min(58vw,24rem)]" fill="none" aria-hidden="true">
        {[46, 54, 64].map((r, i) => (
          <g key={r} className="plate" style={{ "--i": i, "--from": `${i % 2 ? 90 : -120}deg` } as React.CSSProperties}>
            <circle cx="32" cy="32" r={r} stroke="var(--line-strong)" strokeWidth="0.5" />
            <circle cx="32" cy="32" r={r} stroke={i === 1 ? "var(--violet)" : "var(--accent)"} strokeWidth={i === 2 ? 2.4 : 1.2} strokeDasharray={i === 2 ? "0.5 4.527" : `${r * 0.9} ${r * 1.4}`} />
          </g>
        ))}
        <circle className="halo" cx="32" cy="42" r="13" fill="var(--violet)" opacity="0.4" />
        <g strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
          <path pathLength="1" d={MARK.cradle} stroke="var(--foreground)" />
          <path pathLength="1" d={MARK.peak} stroke="var(--accent)" />
          <path className="core" d={MARK.core} stroke="var(--violet)" />
        </g>
      </svg>
      <button type="button" className="btn btn-line btn-small absolute bottom-[max(2rem,env(safe-area-inset-bottom))]">
        Skip intro
      </button>
    </div>
  );
}
