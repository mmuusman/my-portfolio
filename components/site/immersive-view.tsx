"use client";

import { Maximize2, Minimize2, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArchitectureBoard } from "@/components/home/architecture-board";
import { EngineStage } from "@/components/home/hero-stage";
import { SkillsBoard } from "@/components/home/skills-board";
import { TimelineBoard } from "@/components/home/timeline-board";
import { IdentityImmersive } from "@/components/profile/identity-immersive";
import { PortalsBoard } from "@/components/projects/portals-board";
import { Dialog } from "@/components/ui/dialog";
import { moveWorld } from "@/components/world/runtime";
import type { Previews } from "@/lib/previews";
import { ui, type ImmersiveScene } from "@/lib/ui-store";
import { world } from "@/lib/world-store";

export const immersiveScenes: { id: ImmersiveScene; label: string }[] = [
  { id: "engine", label: "Neural Engine" },
  { id: "identity", label: "Identity" },
  { id: "architecture", label: "Architecture" },
  { id: "constellation", label: "Skills" },
  { id: "portals", label: "Projects" },
  { id: "timeline", label: "Timeline" },
];

const onFullscreen = (notify: () => void) => {
  document.addEventListener("fullscreenchange", notify);
  return () => document.removeEventListener("fullscreenchange", notify);
};

function View({ scene, previews }: { scene: ImmersiveScene; previews: Previews }) {
  const host = useRef<HTMLDivElement>(null);
  const { status } = world.useStore();
  const fullscreen = useSyncExternalStore(onFullscreen, () => Boolean(document.fullscreenElement), () => false);
  const [supported] = useState(() => document.fullscreenEnabled);

  useEffect(() => {
    moveWorld(host.current);
    return () => {
      moveWorld(null);
      if (document.fullscreenElement) void document.exitFullscreen();
    };
  }, []);

  const tall = "h-[max(22rem,calc(100dvh-10.5rem))]";
  return (
    <div ref={host} className="immersive relative h-full bg-background">
      <div className="relative z-10 flex h-full flex-col">
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-line bg-(--veil) px-3 backdrop-blur-md sm:px-6">
          <div role="group" aria-label="Scene" className="scrollbar-none flex min-w-0 flex-1 gap-2 overflow-x-auto py-2">
            {immersiveScenes.map((item) => (
              <button key={item.id} type="button" className="choice shrink-0" aria-pressed={item.id === scene} onClick={() => ui.set({ immersive: item.id })}>
                {item.label}
              </button>
            ))}
          </div>
          {supported ? (
            <button type="button" className="btn btn-line btn-small btn-icon" aria-label={fullscreen ? "Leave full screen" : "Full screen"} onClick={() => void (fullscreen ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}>
              {fullscreen ? <Minimize2 className="size-4" aria-hidden="true" /> : <Maximize2 className="size-4" aria-hidden="true" />}
            </button>
          ) : null}
          <button type="button" className="btn btn-line btn-small btn-icon" aria-label="Close immersive view" onClick={() => ui.set({ immersive: null })}>
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        {status === "off" || status === "lost" ? <p className="px-5 pt-3 text-center text-sm text-muted">3D is off on this device, so these are drawings. You can change that in display settings.</p> : null}
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
          {scene === "engine" ? <EngineStage layer="overlay" className="h-full min-h-[22rem]" /> : null}
          {scene === "identity" ? <IdentityImmersive /> : null}
          {scene === "architecture" ? (
            <div className="shell py-6">
              <ArchitectureBoard layer="overlay" stageClass={tall} />
            </div>
          ) : null}
          {scene === "constellation" ? (
            <div className="shell py-6">
              <SkillsBoard layer="overlay" stageClass={tall} />
            </div>
          ) : null}
          {scene === "portals" ? (
            <div className="pb-8">
              <PortalsBoard previews={previews} layer="overlay" stageClass="h-[max(20rem,calc(100dvh-14.5rem))]" />
            </div>
          ) : null}
          {scene === "timeline" ? <TimelineBoard layer="overlay" /> : null}
        </div>
      </div>
    </div>
  );
}

/** Any of the 3D scenes at full size. It borrows the page's canvas, so there is still one WebGL context. */
export function ImmersiveView({ previews }: { previews: Previews }) {
  const { immersive } = ui.useStore();
  return (
    <Dialog open={immersive !== null} onClose={() => ui.set({ immersive: null })} label="Immersive view" showsWorld bare className="m-0 h-dvh w-dvw">
      {immersive ? <View scene={immersive} previews={previews} /> : null}
    </Dialog>
  );
}
