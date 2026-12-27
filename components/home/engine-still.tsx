import Image from "next/image";
import { profile } from "@/data/profile";

const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);
const MODULES = [
  [-268, -164],
  [268, -164],
  [268, 164],
  [-268, 164],
];

/** The Neural Engine as a flat instrument drawing. It holds the portrait, so the page is complete without WebGL. */
export function EngineStill() {
  return (
    <>
      <svg viewBox="-450 -450 900 900" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="still-core">
            <stop offset="0.35" stopColor="var(--accent)" stopOpacity="0.32" />
            <stop offset="0.7" stopColor="var(--violet)" stopOpacity="0.14" />
            <stop offset="1" stopColor="var(--violet)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="330" fill="url(#still-core)" />
        {MODULES.map(([x, y]) => (
          <g key={`${x}${y}`}>
            <path d={`M${x * 0.55} ${y * 0.55} L${x * 0.88} ${y * 0.88}`} stroke="var(--accent)" strokeWidth="2.5" strokeDasharray="4 7" />
            <rect x={x - 34} y={y - 34} width="68" height="68" rx="14" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="1.5" />
            <rect x={x - 17} y={y - 17} width="34" height="34" rx="6" stroke="var(--accent)" strokeWidth="2" />
          </g>
        ))}
        {TICKS.map((angle) => (
          <path key={angle} d={`M0 ${angle % 45 ? -196 : -206} V-184`} transform={`rotate(${angle})`} stroke="var(--accent)" strokeOpacity={angle % 45 ? 0.5 : 1} strokeWidth="1.5" />
        ))}
        <circle r="166" stroke="var(--line-strong)" strokeWidth="9" />
        <ellipse rx="292" ry="96" transform="rotate(-7)" stroke="var(--line-strong)" strokeWidth="5" />
        <ellipse rx="352" ry="78" transform="rotate(15)" stroke="var(--violet)" strokeOpacity="0.55" strokeWidth="1.5" />
        <circle cx="284" cy="-52" r="7" fill="var(--accent)" />
        <circle cx="-318" cy="-108" r="6" fill="var(--violet)" />
      </svg>
      <div className="absolute left-1/2 top-1/2 size-[36cqmin] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-2 border-accent/60">
        <Image src="/profile.jpg" alt={`Portrait of ${profile.name}`} fill priority sizes="(min-width: 1024px) 340px, 40vw" className="object-cover" />
      </div>
    </>
  );
}
