import { useId, type ReactNode } from "react";
import type { DemoArt } from "@/data/demo-store";

/** Drawn for this demo, so no brand or real product is shown. */
const SHAPES: Record<DemoArt, (fill: string) => ReactNode> = {
  phone: (fill) => (
    <>
      <rect x="72" y="22" width="56" height="116" rx="11" fill={fill} />
      <rect x="77" y="28" width="46" height="104" rx="6" fill="#0b1020" fillOpacity="0.78" />
      <path d="M77 100 L123 64 V126 a6 6 0 0 1 -6 6 H83 a6 6 0 0 1 -6 -6 Z" fill={fill} fillOpacity="0.55" />
      <rect x="93" y="32" width="14" height="3.5" rx="1.75" fill="#fff" fillOpacity="0.5" />
    </>
  ),
  laptop: (fill) => (
    <>
      <rect x="48" y="36" width="104" height="70" rx="7" fill={fill} />
      <rect x="53" y="41" width="94" height="60" rx="3" fill="#0b1020" fillOpacity="0.78" />
      <path d="M53 88 L100 52 L147 80 V98 a3 3 0 0 1 -3 3 H56 a3 3 0 0 1 -3 -3 Z" fill={fill} fillOpacity="0.55" />
      <path d="M34 110 H166 L160 121 a5 5 0 0 1 -4 2 H44 a5 5 0 0 1 -4 -2 Z" fill={fill} />
      <rect x="86" y="110" width="28" height="4" rx="2" fill="#0b1020" fillOpacity="0.45" />
    </>
  ),
  earbuds: (fill) => (
    <>
      <rect x="58" y="78" width="84" height="54" rx="22" fill={fill} />
      <path d="M58 100 H142" stroke="#0b1020" strokeOpacity="0.45" strokeWidth="2.5" />
      <circle cx="100" cy="112" r="3" fill="#fff" fillOpacity="0.8" />
      <path d="M78 30 a13 13 0 1 1 6 25 v15 a5 5 0 0 1 -10 0 V44 Z M122 30 a13 13 0 1 0 -6 25 v15 a5 5 0 0 0 10 0 V44 Z" fill={fill} />
    </>
  ),
  headphones: (fill) => (
    <>
      <path d="M56 96 V84 a44 44 0 0 1 88 0 V96" fill="none" stroke={fill} strokeWidth="9" strokeLinecap="round" />
      <rect x="44" y="84" width="26" height="46" rx="12" fill={fill} />
      <rect x="130" y="84" width="26" height="46" rx="12" fill={fill} />
      <rect x="62" y="90" width="9" height="34" rx="4.5" fill="#0b1020" fillOpacity="0.55" />
      <rect x="129" y="90" width="9" height="34" rx="4.5" fill="#0b1020" fillOpacity="0.55" />
    </>
  ),
  charger: (fill) => (
    <>
      <rect x="66" y="46" width="68" height="72" rx="13" fill={fill} />
      <rect x="82" y="28" width="7" height="20" rx="2.5" fill={fill} />
      <rect x="111" y="28" width="7" height="20" rx="2.5" fill={fill} />
      <rect x="82" y="68" width="36" height="8" rx="4" fill="#0b1020" fillOpacity="0.7" />
      <rect x="82" y="86" width="36" height="8" rx="4" fill="#0b1020" fillOpacity="0.7" />
    </>
  ),
  keyboard: (fill) => (
    <>
      <rect x="30" y="52" width="140" height="62" rx="10" fill={fill} />
      {[0, 1, 2].flatMap((row) => Array.from({ length: 9 }, (_, i) => <rect key={`${row}-${i}`} x={38 + i * 14} y={60 + row * 14} width="11" height="11" rx="2.5" fill="#0b1020" fillOpacity="0.62" />))}
      <rect x="66" y="101.5" width="68" height="7" rx="2.5" fill="#0b1020" fillOpacity="0.62" />
    </>
  ),
};

export function ProductArt({ art, hue, className = "" }: { art: DemoArt; hue: number; className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 200 160" className={className} aria-hidden="true" style={{ background: `radial-gradient(circle at 50% 42%, hsl(${hue} 70% 62% / 0.26), transparent 68%)` }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={`hsl(${hue} 46% 84%)`} />
          <stop offset="0.5" stopColor={`hsl(${hue} 42% 58%)`} />
          <stop offset="1" stopColor={`hsl(${hue + 35} 44% 40%)`} />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="143" rx="56" ry="5" fill="#000" fillOpacity="0.16" />
      {SHAPES[art](`url(#${id})`)}
    </svg>
  );
}
