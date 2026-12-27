/** Types shared by React and the scenes. Kept free of Three.js imports so pages stay light. */
import type { SystemModel } from "@/data/architectures";
import type { MilestoneKind } from "@/data/timeline";

export type EngineModuleId = "frontend" | "backend" | "data" | "ai";

export type SceneStates = {
  engine: { active: EngineModuleId | null; portrait: string };
  architecture: { system: SystemModel; selected: string | null; step: number; moving: boolean; blocked: string | null; /** Links drawn as faults, written "from-to". */ faults?: string[] };
  constellation: {
    groups: { id: string; skills: string[] }[];
    links: [string, string][];
    active: string | null;
    skill: string | null;
    /** Increment to return the camera to its starting angle. */
    reset: number;
    nudge: number;
  };
  portals: { items: { slug: string; image: string | null }[]; active: number; solo?: boolean };
  timeline: { items: { id: string; kind: MilestoneKind }[]; active: number };
  network: { sizes: number[]; weights: number[][][]; activations: number[][]; pulse: number };
  finale: { scattered: boolean };
};

export type SceneId = keyof SceneStates;
