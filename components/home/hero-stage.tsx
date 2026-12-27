"use client";

import { Maximize2, UserRound } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { EngineStill } from "@/components/home/engine-still";
import type { EngineModuleId } from "@/components/world/scenes/states";
import { Stage } from "@/components/world/stage";
import { skillUniverse, type SkillGroup } from "@/data/skills";
import { openImmersive } from "@/lib/ui-store";

const MODULES: { id: EngineModuleId; group: SkillGroup["id"]; label: string; x: number; y: number }[] = [
  { id: "frontend", group: "frontend", label: "Frontend", x: -30, y: -11 },
  { id: "ai", group: "ai", label: "AI", x: 30, y: -11 },
  { id: "backend", group: "backend", label: "Backend", x: -30, y: 25 },
  { id: "data", group: "databases", label: "Data", x: 30, y: 25 },
];

const PORTRAIT = "/_next/image?url=%2Fprofile.jpg&w=828&q=75";

/** The Neural Engine with its four modules as real buttons. */
export function EngineStage({ layer = "page", className = "" }: { layer?: "page" | "overlay"; className?: string }) {
  const [pinned, setPinned] = useState<EngineModuleId | null>(null);
  const [hovered, setHovered] = useState<EngineModuleId | null>(null);
  const active = hovered ?? pinned;
  const shown = MODULES.find((module) => module.id === active);
  const group = shown && skillUniverse.find((item) => item.id === shown.group);

  return (
    <Stage scene="engine" layer={layer} formation="engine" state={{ active, portrait: PORTRAIT }} className={className} still={<EngineStill />}>
      {MODULES.map((module) => (
        <button
          key={module.id}
          type="button"
          data-anchor={module.id}
          style={{ "--x": `calc(50cqw + ${module.x}cqmin)`, "--y": `calc(50cqh + ${module.y}cqmin)` } as CSSProperties}
          aria-pressed={pinned === module.id}
          aria-describedby={active === module.id ? "module-note" : undefined}
          onClick={() => setPinned((current) => (current === module.id ? null : module.id))}
          onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(module.id)}
          onPointerLeave={() => setHovered(null)}
          onFocus={(event) => event.currentTarget.matches(":focus-visible") && setHovered(module.id)}
          onBlur={() => setHovered(null)}
          className="node-label"
        >
          {module.label}
        </button>
      ))}
      <p id="module-note" aria-live="polite" className={`absolute inset-x-4 bottom-3 mx-auto w-fit max-w-md rounded-lg px-3 py-2 text-center text-sm text-muted transition-opacity ${group ? "bg-(--veil) opacity-100" : "opacity-0"}`}>
        {group ? (
          <>
            <span className="font-medium text-foreground">{group.description}.</span> {group.skills.slice(0, 4).map((skill) => skill.name).join(", ")}
          </>
        ) : null}
      </p>
    </Stage>
  );
}

export function HeroStage() {
  return (
    <div className="relative mx-auto h-[min(108vw,62svh)] w-full pt-16 lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[61%] lg:pt-14">
      <EngineStage className="h-full" />
      <div className="absolute bottom-[1.2rem] right-[11.75rem] flex gap-2 max-lg:hidden">
        <Link href="/profile" className="btn btn-line btn-small">
          <UserRound className="size-4 text-accent" aria-hidden="true" /> Explore my 3D profile
        </Link>
        <button type="button" onClick={() => openImmersive("engine")} className="btn btn-line btn-small">
          <Maximize2 className="size-4" aria-hidden="true" /> Immersive view
        </button>
      </div>
    </div>
  );
}
