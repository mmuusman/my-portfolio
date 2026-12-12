"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <span className="relative mr-[0.28em] inline-block">
      <motion.span style={{ opacity }} className="motion-reduce:!opacity-100">{word}</motion.span>
    </span>
  );
}

/** Text that brightens word by word as it scrolls through the viewport. Reduced motion shows it fully lit (CSS), with identical markup on server and client. */
export function WordReveal({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.55"] });
  const words = text.split(" ");

  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => {
          const start = i / words.length;
          return <Word key={`${word}-${i}`} word={word} progress={scrollYProgress} range={[start, Math.min(1, start + 1.5 / words.length)]} />;
        })}
      </span>
    </p>
  );
}
