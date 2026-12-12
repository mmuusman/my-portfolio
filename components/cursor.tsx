"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useSyncExternalStore } from "react";

/**
 * Subtle follower ring for mouse users. The native cursor stays visible, so
 * nothing is lost for keyboard, touch or assistive-technology users.
 */
export function Cursor() {
  const enabled = useSyncExternalStore(
    () => () => {},
    () =>
      window.matchMedia("(pointer: fine) and (hover: hover)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 220, damping: 22, mass: 0.4 });
  const ry = useSpring(y, { stiffness: 220, damping: 22, mass: 0.4 });
  const scale = useSpring(1, { stiffness: 260, damping: 20 });

  useEffect(() => {
    if (!enabled) return;
    const move = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      const target = event.target as Element | null;
      scale.set(target?.closest("a, button, [data-cursor], input, textarea, label") ? 1.9 : 1);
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
  }, [enabled, x, y, scale]);

  if (!enabled) return null;
  return (
    <>
      <motion.div aria-hidden="true" className="cursor-ring" style={{ x: rx, y: ry, scale }} />
      <motion.div aria-hidden="true" className="cursor-dot" style={{ x, y }} />
    </>
  );
}
