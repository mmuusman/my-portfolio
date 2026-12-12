"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const phrases = ["modern web applications", "robust backend systems", "AI-powered features", "cross-platform mobile apps"];

/** Rotating specialties. Reduced motion shows the first phrase only. */
export function RoleRotator() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % phrases.length), 2600);
    return () => clearInterval(id);
  }, []);

  return (
    <p className="flex flex-wrap items-baseline gap-x-2 text-lg text-muted sm:text-xl">
      <span>I build</span>
      <span className="relative inline-flex h-[1.5em] min-w-[16ch] items-baseline overflow-hidden align-bottom">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={phrases[index]}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="serif whitespace-nowrap text-gradient text-[1.15em]"
          >
            {phrases[index]}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="sr-only">: {phrases.join(", ")}.</span>
    </p>
  );
}
