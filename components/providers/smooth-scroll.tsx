"use client";

import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";

type ScrollControl = { stop: () => void; start: () => void };
const noop: ScrollControl = { stop: () => {}, start: () => {} };
const ScrollContext = createContext<ScrollControl>(noop);

/** Lets overlays (menu, dialog) pause smooth scrolling while open. */
export function useScrollControl() {
  return useContext(ScrollContext);
}

/**
 * Smooth scrolling with Lenis, and a MotionConfig that makes every motion
 * animation honour the visitor's "reduce motion" setting. With reduced motion
 * Lenis is not created and the browser scrolls natively.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      anchors: { offset: -88 },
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
  }, []);

  const control = useMemo<ScrollControl>(
    () => ({
      stop: () => lenisRef.current?.stop(),
      start: () => lenisRef.current?.start(),
    }),
    [],
  );

  return (
    <MotionConfig reducedMotion="user">
      <ScrollContext.Provider value={control}>{children}</ScrollContext.Provider>
    </MotionConfig>
  );
}
