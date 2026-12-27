import Image from "next/image";
import { profile } from "@/data/profile";
import { PORTRAIT } from "@/lib/identity";

const TICKS = Array.from({ length: 60 }, (_, i) => i * 6);

/** The identity sculpture as a drawing: the same frame, circuitry and projector around the same photograph. */
export function IdentityStill({ eager = false }: { eager?: boolean }) {
  return (
    <div className="absolute left-1/2 top-[47%] aspect-[262/380] h-[min(84cqh,112cqw)] -translate-x-1/2 -translate-y-1/2">
      <svg viewBox="0 0 262 380" className="absolute inset-0 h-full w-full overflow-visible" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="identity-glow" cx="0.5" cy="0.42" r="0.6">
            <stop offset="0" stopColor="var(--accent)" stopOpacity="0.26" />
            <stop offset="0.6" stopColor="var(--violet)" stopOpacity="0.14" />
            <stop offset="1" stopColor="var(--violet)" stopOpacity="0.02" />
          </radialGradient>
        </defs>
        <path d="M44 4 H249 L258 13 V292 L214 336 H13 L4 327 V48 Z" fill="url(#identity-glow)" stroke="var(--line-strong)" strokeWidth="6" strokeLinejoin="round" />
        <path d="M50 15 H243 L247 19 V286 L208 325 H19 L15 321 V54 Z" stroke="var(--accent)" strokeWidth="1.5" strokeOpacity="0.8" />
        <g stroke="var(--accent)" strokeOpacity="0.4" strokeWidth="1.2">
          <path d="M30 70 H58 L76 88 V120 M30 104 H46 L58 116 V170 M30 210 V176 L44 162 M232 60 V96 L214 114 V150 M232 130 V176 L220 188 V226 M206 34 V52 L190 68 H170" />
          <path d="M96 34 V46 L110 60 H136" stroke="var(--violet)" />
        </g>
        <g fill="var(--accent)">
          {[[76, 122], [58, 172], [44, 160], [214, 152], [220, 228], [168, 68]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3" />
          ))}
        </g>
        <ellipse cx="131" cy="354" rx="118" ry="19" fill="var(--surface)" stroke="var(--line-strong)" strokeWidth="2" />
        <ellipse cx="131" cy="350" rx="92" ry="13" stroke="var(--accent)" strokeWidth="2" />
        {TICKS.map((angle) => {
          const a = (angle * Math.PI) / 180;
          return <path key={angle} d={`M${(131 + Math.cos(a) * 104).toFixed(1)} ${(352 + Math.sin(a) * 15.6).toFixed(1)} L${(131 + Math.cos(a) * 112).toFixed(1)} ${(352 + Math.sin(a) * 17.2).toFixed(1)}`} stroke="var(--violet)" strokeOpacity="0.7" />;
        })}
      </svg>
      <div className="absolute -left-[20%] top-[-2.6%] aspect-square w-[140%]">
        <Image src={PORTRAIT} alt={`Portrait of ${profile.name}`} fill unoptimized loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} className="object-contain" />
      </div>
    </div>
  );
}
