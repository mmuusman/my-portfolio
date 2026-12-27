import type { Object3D, PerspectiveCamera, Scene, Texture, WebGLRenderer } from "three";
import type { Kit } from "./materials";
import type { Preset } from "./quality";

export type FormationId = "engine" | "slabs" | "clusters" | "vortex" | "layers" | "helix" | "name" | "identity" | "field";

export type Frame = {
  time: number;
  dt: number;
  /** Smoothed pointer, -1 to 1 across the stage. Zero for touch and keyboard. */
  px: number;
  py: number;
  /** Stage centre relative to the viewport centre, in viewport heights. 0 is centred, 1 is one screen above. */
  scroll: number;
  /** True while a mouse is over the stage or something in it has focus, so moving labels can hold still. */
  attention: boolean;
  /** False when the visitor prefers reduced motion: eases should finish at once. */
  motion: boolean;
};

export type SceneContext<E = unknown> = {
  renderer: WebGLRenderer;
  preset: Preset;
  kit: Kit;
  emit: (event: E) => void;
  invalidate: () => void;
  loadTexture: (url: string, fallback?: string) => Promise<Texture | null>;
};

export type SceneInstance<S = unknown> = {
  scene: Scene;
  camera: PerspectiveCamera;
  /** Points that DOM labels follow, matched to `data-anchor` attributes in the stage. */
  anchors: Map<string, Object3D>;
  setState: (state: S) => void;
  update: (frame: Frame) => void;
  resize: (width: number, height: number) => void;
  drag?: (dx: number, dy: number) => void;
  zoom?: (delta: number) => void;
  theme?: (dark: boolean) => void;
  dispose: () => void;
};

export type SceneFactory<S = unknown, E = unknown> = (context: SceneContext<E>, state: S) => SceneInstance<S>;
