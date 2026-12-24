import { Code2, Layers, ShoppingBag } from "lucide-react";
import type { ReactNode } from "react";
import { TechIcon } from "@/components/ui/tech-icon";
import type { Project } from "@/data/projects";

/**
 * Cover illustrations for projects that have no real screenshot yet.
 * They are abstract artwork that hints at the kind of project (a store, a static
 * site, AI exercises). They are NOT interface captures and are labelled as such.
 * Drop a real image at public/projects/<slug>.png|jpg|webp to replace a cover.
 */

const tile = "fill-[url(#tile)] stroke-white/10";

function MarketplaceArt() {
  const cells = [
    [28, 30], [150, 30], [272, 30],
    [28, 128], [150, 128], [272, 128],
  ];
  return (
    <>
      <svg viewBox="0 0 400 250" className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="tile" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22d3ee" stopOpacity=".22" />
            <stop offset="1" stopColor="#3b82f6" stopOpacity=".05" />
          </linearGradient>
        </defs>
        {cells.map(([x, y], i) => (
          <g key={i} opacity={i === 1 || i === 4 ? 1 : 0.7}>
            <rect x={x} y={y} width="100" height="92" rx="14" className={tile} />
            <rect x={x + 12} y={y + 12} width="76" height="44" rx="8" fill="#22d3ee" opacity=".10" />
            <rect x={x + 12} y={y + 66} width="48" height="6" rx="3" fill="#eaf2ff" opacity=".25" />
            <rect x={x + 12} y={y + 77} width="28" height="5" rx="2.5" fill="#5eead4" opacity=".4" />
          </g>
        ))}
      </svg>
      <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-accent/40 bg-[var(--cover-icon-bg)] text-accent-strong shadow-[0_0_60px_8px_rgba(34,211,238,0.28)] backdrop-blur">
        <ShoppingBag className="h-9 w-9" strokeWidth={1.5} aria-hidden="true" />
      </span>
    </>
  );
}

function StaticSiteArt() {
  return (
    <>
      <svg viewBox="0 0 400 250" className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#5eead4" stopOpacity=".5" />
            <stop offset="1" stopColor="#3b82f6" stopOpacity=".1" />
          </linearGradient>
        </defs>
        {[40, 72, 104, 136, 168, 200].map((y, i) => (
          <rect key={y} x="28" y={y} width={[150, 110, 190, 90, 140, 70][i]} height="10" rx="5" fill="url(#bar)" opacity={0.9 - i * 0.1} />
        ))}
        <rect x="236" y="36" width="136" height="178" rx="16" className="fill-white/[0.03] stroke-white/10" />
        <rect x="236" y="36" width="136" height="26" rx="16" className="fill-white/[0.05]" />
      </svg>
      <span className="absolute right-[18%] top-1/2 grid h-20 w-20 -translate-y-1/2 translate-x-1/2 place-items-center rounded-2xl border border-accent/40 bg-[var(--cover-icon-bg)] text-accent-strong shadow-[0_0_60px_8px_rgba(34,211,238,0.24)] backdrop-blur">
        <Code2 className="h-9 w-9" strokeWidth={1.5} aria-hidden="true" />
      </span>
    </>
  );
}

function PuzzleArt() {
  // A 3x3 sliding-tile board with one blank square: the classic 8-puzzle the notebook is about.
  const tiles = [1, 2, 3, 4, 0, 5, 6, 7, 8];
  return (
    <>
      <svg viewBox="0 0 400 250" className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22d3ee" stopOpacity=".25" />
            <stop offset="1" stopColor="#3b82f6" stopOpacity=".08" />
          </linearGradient>
        </defs>
        {[0, 1, 2].map((r) => (
          <path key={r} d={`M0 ${60 + r * 70} Q100 ${30 + r * 70} 200 ${60 + r * 70} T400 ${60 + r * 70}`} fill="none" stroke="#22d3ee" strokeOpacity=".08" />
        ))}
        {tiles.map((n, i) => {
          const x = 125 + (i % 3) * 52;
          const y = 45 + Math.floor(i / 3) * 52;
          return n === 0 ? (
            <rect key={i} x={x} y={y} width="46" height="46" rx="10" fill="none" stroke="#5eead4" strokeOpacity=".5" strokeDasharray="4 5" />
          ) : (
            <g key={i}>
              <rect x={x} y={y} width="46" height="46" rx="10" fill="url(#pt)" stroke="#fff" strokeOpacity=".12" />
              <text x={x + 23} y={y + 30} textAnchor="middle" fontSize="20" fontWeight="600" fill="#eaf2ff" opacity=".85" fontFamily="ui-monospace, monospace">{n}</text>
            </g>
          );
        })}
      </svg>
    </>
  );
}

function GenericArt() {
  return (
    <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border border-accent/40 bg-[var(--cover-icon-bg)] text-accent-strong shadow-[0_0_60px_8px_rgba(34,211,238,0.24)]">
      <Layers className="h-9 w-9" strokeWidth={1.5} aria-hidden="true" />
    </span>
  );
}

const art: Record<string, () => ReactNode> = {
  rovado: MarketplaceArt,
  "frontend-portfolio": StaticSiteArt,
  "ai-labs-python": PuzzleArt,
};

export function ProjectCover({ project }: { project: Project }) {
  const Art = art[project.slug] ?? GenericArt;
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-[var(--preview-bg)]" role="img" aria-label={`Cover illustration for ${project.title}. This is artwork, not a screenshot.`}>
      <div className="absolute inset-0 bg-[radial-gradient(520px_280px_at_75%_0%,rgba(34,211,238,0.16),transparent),radial-gradient(420px_260px_at_0%_100%,rgba(59,130,246,0.14),transparent)]" aria-hidden="true" />
      <div className="bg-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <Art />
      <ul className="absolute left-4 top-4 flex gap-1.5" aria-hidden="true">
        {project.tags.slice(0, 4).map((tag) => (
          <li key={tag} className="grid h-8 w-8 place-items-center rounded-lg border border-border bg-[var(--cover-icon-bg)] text-muted backdrop-blur">
            <TechIcon name={tag} className="h-4 w-4" />
          </li>
        ))}
      </ul>
      <p className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted/80" aria-hidden="true">
        <span className="truncate">{project.title.split("—")[0].trim()}</span>
        <span className="shrink-0 rounded-full border border-border bg-[var(--cover-icon-bg)] px-2.5 py-1 backdrop-blur">Cover illustration</span>
      </p>
    </div>
  );
}
