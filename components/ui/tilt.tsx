"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { type ReactNode } from "react";

/** Tilts its content toward a mouse. Touch and keyboard users get the flat layout. */
export function Tilt({ children, className = "", max = 8 }: { children: ReactNode; className?: string; max?: number }) {
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const x = useSpring(px, { stiffness: 160, damping: 18 });
  const y = useSpring(py, { stiffness: 160, damping: 18 });
  const rotateY = useTransform(x, [0, 1], [-max, max]);
  const rotateX = useTransform(y, [0, 1], [max, -max]);
  const film = useTransform(x, (value) => `${value * 100}%`);

  return (
    <div style={{ perspective: 1200 }} className={className}>
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d", "--film": film } as never}
        className="relative h-full"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const rect = event.currentTarget.getBoundingClientRect();
          px.set((event.clientX - rect.left) / rect.width);
          py.set((event.clientY - rect.top) / rect.height);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
