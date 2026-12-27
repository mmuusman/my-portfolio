"use client";

import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { prefersReducedMotion, settings } from "@/lib/settings";

type ScrollControl = { stop: () => void; start: () => void };
const ScrollContext = createContext<ScrollControl>({ stop: () => {}, start: () => {} });

/** Lets overlays (menu, dialogs) pause smooth scrolling while open. */
export const useScrollControl = () => useContext(ScrollContext);

/**
 * Smooth scrolling with Lenis, and a MotionConfig that makes every motion
 * animation honour reduced motion, from the system or the site's own setting.
 * With reduced motion Lenis is not created and the browser scrolls natively.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const { reduceMotion } = settings.useStore();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      anchors: { offset: -72 },
      stopInertiaOnNavigate: true,
    });
    lenisRef.current = lenis;
    let frame = requestAnimationFrame(function loop(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduceMotion]);

  const control = useMemo<ScrollControl>(
    () => ({
      stop: () => lenisRef.current?.stop(),
      start: () => lenisRef.current?.start(),
    }),
    [],
  );

  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
      <ScrollContext.Provider value={control}>{children}</ScrollContext.Provider>
    </MotionConfig>
  );
}
