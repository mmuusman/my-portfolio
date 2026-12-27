/** Types shared by React and the scenes. Kept free of Three.js imports so pages stay light. */
import type { SystemModel } from "@/data/architectures";
import type { MilestoneKind } from "@/data/timeline";
import type { TreePicture } from "@/lib/algorithms/tree-picture";

export type EngineModuleId = "frontend" | "backend" | "data" | "ai";

export type IdentityZone = "engineering" | "ai" | "projects" | "experience" | "connect";
export type IdentityView = "front" | "side" | "back";
/** A single camera instruction. A new id makes the scene carry it out once. */
export type IdentityCommand = { id: number } & ({ kind: "turn" | "tilt" | "zoom"; by: number } | { kind: "reset" });
/** Sent by the scene, so the page can enable only the controls that would do something. */
export type IdentityEvent = { moved: boolean; canZoomIn: boolean; canZoomOut: boolean };

export type SceneStates = {
  identity: {
    portrait: string;
    /** full: the sculpture with every zone. bust: the sculpture alone. signal: the sculpture with only its contact links. */
    variant: "full" | "bust" | "signal";
    view: IdentityView;
    zone: IdentityZone | null;
    /** Open skill group in the engineering zone. */
    group: string | null;
    /** The skill, project or milestone being inspected. */
    picked: string | null;
    /** Closes in on the portrait and clears everything around it. */
    focus: boolean;
    /** The portrait turned into particles that form the mark. */
    dissolved: boolean;
    command: IdentityCommand | null;
    tech: { id: string; skills: string[] }[];
    models: string[];
    projects: string[];
    milestones: { id: string; kind: MilestoneKind }[];
    links: string[];
    network: { sizes: number[]; weights: number[][][]; activations: number[][] };
  };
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
  portals: { items: { slug: string; image: string | null }[]; active: number; solo?: boolean; /** Flies through the open gate. The page changes to its studio at the end. */ entering?: boolean };
  timeline: { items: { id: string; kind: MilestoneKind }[]; active: number };
  network: { sizes: number[]; weights: number[][][]; activations: number[][]; pulse: number };
  searchtree: { tree: TreePicture; /** Boards opened so far. */ step: number; /** Lights the solution and dims the rest. */ solved: boolean };
  finale: { scattered: boolean };
};

export type SceneId = keyof SceneStates;

/** What a scene may send back to the page. Most send nothing. */
export type SceneEvents = { [K in SceneId]: K extends "identity" ? IdentityEvent : never };
