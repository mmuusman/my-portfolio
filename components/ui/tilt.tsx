"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

/** 3D tilt with a moving glare. Only reacts to a mouse; touch keeps the layout flat. */
export function Tilt({ children, className = "", max = 8, disabled = false }: { children: ReactNode; className?: string; max?: number; disabled?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spx = useSpring(px, { stiffness: 180, damping: 18 });
  const spy = useSpring(py, { stiffness: 180, damping: 18 });
  const rotateY = useTransform(spx, [0, 1], [-max, max]);
  const rotateX = useTransform(spy, [0, 1], [max, -max]);
  const glare = useTransform([spx, spy], ([a, b]) => `radial-gradient(420px circle at ${(a as number) * 100}% ${(b as number) * 100}%, rgba(255,255,255,0.12), transparent 55%)`);

  if (disabled) {
    return (
      <div className={className}>
        <div className="relative h-full">{children}</div>
      </div>
    );
  }

  return (
    <div style={{ perspective: 1100 }} className={className}>
      <motion.div
        ref={ref}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative h-full will-change-transform"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse" || !ref.current) return;
          const rect = ref.current.getBoundingClientRect();
          px.set((event.clientX - rect.left) / rect.width);
          py.set((event.clientY - rect.top) / rect.height);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
      >
        {children}
        <motion.div aria-hidden="true" style={{ background: glare }} className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 [div:hover>&]:opacity-100" />
      </motion.div>
    </div>
  );
}
