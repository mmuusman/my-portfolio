"use client";

import dynamic from "next/dynamic";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { TechIcon } from "@/components/ui/tech-icon";

// Three.js is loaded only after the page is interactive, so it never blocks first paint.
const HeroScene = dynamic(() => import("@/components/hero-scene"), { ssr: false });

const chips = [
  { label: "React", icon: "React.js", pos: "left-[-2%] top-[18%]", depth: 22, delay: "0s" },
  { label: "Next.js", icon: "Next.js", pos: "right-[-3%] top-[10%]", depth: 34, delay: "-1.4s" },
  { label: "Node.js", icon: "Node.js", pos: "left-[2%] bottom-[14%]", depth: 28, delay: "-2.8s" },
  { label: "LLM APIs", icon: "Generative AI", pos: "right-[-1%] bottom-[20%]", depth: 40, delay: "-4.2s" },
];

/** Photo + 3D core + floating tech chips, with pointer parallax. */
export function HeroVisual({ children }: { children: ReactNode }) {
  const [sceneReady, setSceneReady] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 20 });
  const sy = useSpring(my, { stiffness: 90, damping: 20 });

  const photoX = useTransform(sx, (v) => v * -10);
  const photoY = useTransform(sy, (v) => v * -10);

  // Start the 3D scene only after the page has loaded and the browser is idle.
  useEffect(() => {
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    let timer = 0;
    const start = () => setSceneReady(true);
    // Phones get a longer quiet period so the page is fully interactive before WebGL starts.
    const quiet = window.innerWidth < 768 ? 2500 : 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (idle) idle(start, { timeout: 2500 });
        else start();
      }, quiet);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div
      className="relative mx-auto aspect-square w-[min(88vw,26rem)] lg:w-full lg:max-w-[34rem]"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const rect = event.currentTarget.getBoundingClientRect();
        mx.set(((event.clientX - rect.left) / rect.width - 0.5) * 2);
        my.set(((event.clientY - rect.top) / rect.height - 0.5) * 2);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      {/* soft glow */}
      <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.28),rgba(59,130,246,0.10)_55%,transparent_72%)] blur-2xl" aria-hidden="true" />

      {/* 3D core (canvas extends beyond the frame for depth) */}
      <div className={`pointer-events-none absolute -inset-[8%] transition-opacity duration-1000 ${sceneReady ? "opacity-100" : "opacity-0"}`} aria-hidden="true">{sceneReady ? <HeroScene /> : null}</div>

      {/* decorative CSS rings: remain if WebGL is unavailable */}
      <div className="absolute inset-[10%] rounded-full border border-accent/20" aria-hidden="true" />
      <div className="spin-slow absolute inset-[4%] rounded-full border border-dashed border-teal/25" aria-hidden="true" />

      {/* photo */}
      <motion.div style={{ x: photoX, y: photoY }} className="absolute inset-[20%]">
        <div className="relative h-full w-full rounded-full p-[4px]">
          <div className="spin-slow absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#5eead4,#22d3ee,#3b82f6,transparent_60%,#5eead4)] opacity-90" aria-hidden="true" />
          <div className="absolute -inset-[6px] rounded-full border border-[var(--subtle-border)]" aria-hidden="true" />
          <div className="relative h-full w-full overflow-hidden rounded-full bg-background">
            {children}
          </div>
        </div>
      </motion.div>

      {/* floating tech chips */}
      {chips.map((chip) => (
        <ChipItem key={chip.label} chip={chip} sx={sx} sy={sy} />
      ))}
    </div>
  );
}

function ChipItem({ chip, sx, sy }: { chip: (typeof chips)[number]; sx: ReturnType<typeof useSpring>; sy: ReturnType<typeof useSpring> }) {
  const x = useTransform(sx, (v) => v * chip.depth);
  const y = useTransform(sy, (v) => v * chip.depth);
  return (
    <motion.div style={{ x, y }} className={`absolute ${chip.pos} hidden sm:block`} aria-hidden="true">
      <div className="float-y glass flex items-center gap-2 rounded-full py-2 pl-3 pr-4 text-xs font-medium shadow-[0_10px_40px_-12px_rgba(34,211,238,0.5)]" style={{ animationDelay: chip.delay }}>
        <TechIcon name={chip.icon} className="h-4 w-4 text-accent-strong" />
        {chip.label}
      </div>
    </motion.div>
  );
}
