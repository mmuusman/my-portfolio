"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useSyncExternalStore } from "react";
import { settings } from "@/lib/settings";

const FINE = "(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)";
const subscribe = (notify: () => void) => {
  const query = window.matchMedia(FINE);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

/** A ring that trails the mouse and opens over things that can be pressed. The real cursor is never hidden. */
export function CursorRing() {
  const fine = useSyncExternalStore(subscribe, () => window.matchMedia(FINE).matches, () => false);
  const { reduceMotion } = settings.useStore();
  const enabled = fine && !reduceMotion;
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 260, damping: 24, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 24, mass: 0.4 });
  const scale = useSpring(0.55, { stiffness: 280, damping: 22 });

  useEffect(() => {
    if (!enabled) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (x.get() < 0) {
        sx.jump(event.clientX);
        sy.jump(event.clientY);
      }
      x.set(event.clientX);
      y.set(event.clientY);
      scale.set((event.target as Element | null)?.closest?.("a, button, label, select, [role=switch]") ? 1.25 : 0.55);
    };
    const leave = () => {
      x.set(-100);
      y.set(-100);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y, sx, sy, scale]);

  return enabled ? <motion.div aria-hidden="true" className="cursor-ring" style={{ x: sx, y: sy, scale }} /> : null;
}
