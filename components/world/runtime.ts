import { prefersReducedMotion, settings } from "@/lib/settings";
import { theme } from "@/lib/theme";
import { world, type Tier } from "@/lib/world-store";
import type { StageLayer, WorldEngine } from "./engine/engine";
import { detectTier, hasWebGL, presets } from "./engine/quality";
import type { FormationId, SceneFactory } from "./engine/types";
import { sceneLoaders } from "./scenes";
import type { SceneId } from "./scenes/states";

type Registration = {
  element: HTMLElement;
  scene: SceneId;
  layer: StageLayer;
  formation?: FormationId;
  quiet?: boolean;
  state: unknown;
  emit: (event: unknown) => void;
};
type Entry = Registration & { near: boolean; mounted: { setState: (state: unknown) => void; unmount: () => void } | null };

/**
 * Connects React stages to the WebGL engine. Nothing here imports Three.js, so
 * pages stay light until a stage is close to the viewport and the page is idle.
 */
const entries = new Set<Entry>();
let engine: WorldEngine | null = null;
let canvas: HTMLCanvasElement | null = null;
let host: HTMLElement | null = null;
let overlayHost: HTMLElement | null = null;
let ready = false;
let tier: Tier | null = null;
/** Changes whenever an engine is torn down, so late downloads can tell they are stale. */
let generation = 0;
/** Open dialogs that cover the page. The world rests while there are any. */
let covers = 0;
/** Highest tier "Auto" may use after the engine reported a low frame rate. */
let ceiling: Tier | "off" | null = null;
let detected: ReturnType<typeof detectTier> | null = null;

const observer =
  typeof IntersectionObserver === "undefined"
    ? null
    : new IntersectionObserver(
        (records) => {
          for (const record of records) {
            if (!record.isIntersecting) continue;
            for (const entry of entries) if (entry.element === record.target) entry.near = true;
            observer?.unobserve(record.target);
          }
          sync();
        },
        { rootMargin: "120% 0px" },
      );

function choose(): { tier: Tier | null; reason: string | null } {
  const { quality } = settings.get();
  if (quality === "lite") return { tier: null, reason: "Lite quality is selected" };
  if (quality !== "auto") return hasWebGL() ? { tier: quality, reason: null } : { tier: null, reason: "This browser has no WebGL 2" };
  if (ceiling === "off") return { tier: null, reason: "3D was turned off to keep the page responsive" };
  detected ??= detectTier();
  return detected.tier && ceiling ? { tier: ceiling, reason: "Detail was lowered to keep the page responsive" } : detected;
}

function teardown() {
  generation++;
  entries.forEach((entry) => (entry.mounted = null));
  engine?.dispose();
  canvas?.remove();
  engine = canvas = tier = null;
}

/** Brings the engine in line with settings, and mounts any stage that has come near. */
function sync() {
  if (!ready || !host || ![...entries].some((entry) => entry.near)) return;
  const next = choose();
  if (next.tier !== tier) {
    teardown();
    world.set({ status: next.tier ? "loading" : "off", tier: next.tier, reason: next.reason });
    if (next.tier) void boot(next.tier);
    return;
  }
  if (!next.tier) world.set({ status: "off", tier: null, reason: next.reason });
  if (engine) entries.forEach((entry) => void mount(entry));
}

async function boot(target: Tier) {
  tier = target;
  const token = generation;
  try {
    const { WorldEngine } = await import("./engine/engine");
    if (token !== generation || !host) return;
    canvas = document.createElement("canvas");
    (overlayHost ?? host).prepend(canvas);
    engine = new WorldEngine({
      canvas,
      preset: presets[target],
      motion: !prefersReducedMotion(),
      dark: theme.get().value !== "light",
      onLost: () => world.set({ status: "lost", reason: "The browser paused 3D graphics" }),
      onRestored: () => world.set({ status: "live", reason: null }),
      onStruggle: () => {
        // An explicit choice of quality is respected even when it is slow.
        if (settings.get().quality !== "auto") return;
        ceiling = target === "cinematic" ? "balanced" : "off";
        sync();
      },
    });
    if (covers > 0) engine.setPaused(true);
    world.set({ status: "live", tier: target });
    entries.forEach((entry) => void mount(entry));
  } catch {
    if (token !== generation) return;
    teardown();
    ceiling = "off";
    world.set({ status: "off", tier: null, reason: "3D graphics could not start" });
  }
}

async function mount(entry: Entry) {
  if (!engine || !entry.near || entry.mounted) return;
  const token = generation;
  let factory: SceneFactory;
  try {
    factory = (await sceneLoaders[entry.scene]()).default;
  } catch {
    return; // The scene file failed to download. Its static artwork stays in place.
  }
  if (token !== generation || !engine || entry.mounted || !entries.has(entry)) return;
  entry.mounted = engine.mount(factory, entry);
}

/** Rests the world until the returned function is called. */
export function coverWorld() {
  if (++covers === 1) engine?.setPaused(true);
  return () => {
    if (--covers === 0) engine?.setPaused(false);
  };
}

export function registerStage(registration: Registration) {
  const entry: Entry = { ...registration, near: registration.layer === "overlay" || !observer, mounted: null };
  entries.add(entry);
  if (entry.near) sync();
  else observer?.observe(entry.element);
  return {
    update(state: unknown) {
      if (state === entry.state) return;
      entry.state = state;
      entry.mounted?.setState(state);
    },
    dispose() {
      entries.delete(entry);
      observer?.unobserve(entry.element);
      entry.mounted?.unmount();
      entry.mounted = null;
    },
  };
}

/** Starts watching settings and boots the engine once the page has settled. */
export function attachWorld(element: HTMLElement) {
  host = element;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const applyMotion = () => engine?.setMotion(!prefersReducedMotion());
  let reduce = prefersReducedMotion();
  let quality = settings.get().quality;
  const stops = [
    theme.subscribe(() => engine?.setTheme(theme.get().value !== "light")),
    settings.subscribe(() => {
      if (prefersReducedMotion() !== reduce) {
        reduce = !reduce;
        applyMotion();
      }
      if (settings.get().quality !== quality) {
        quality = settings.get().quality;
        ceiling = null;
        sync();
      }
    }),
  ];
  motionQuery.addEventListener("change", applyMotion);

  let timer = 0;
  const begin = () => {
    ready = true;
    sync();
  };
  const settle = () => {
    // Phones get a quiet moment first, so the page answers taps before WebGL starts.
    timer = window.setTimeout(
      () => ("requestIdleCallback" in window ? window.requestIdleCallback(begin, { timeout: 1500 }) : begin()),
      window.innerWidth < 768 ? 900 : 60,
    );
  };
  if (document.readyState === "complete") settle();
  else window.addEventListener("load", settle, { once: true });

  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("load", settle);
    motionQuery.removeEventListener("change", applyMotion);
    stops.forEach((stop) => stop());
    teardown();
    ready = false;
    host = null;
    world.set({ status: "off", tier: null, reason: null });
  };
}

/** Moves the canvas into the immersive view, and back when it closes. The WebGL context survives the move. */
export function moveWorld(element: HTMLElement | null) {
  overlayHost = element;
  const target = element ?? host;
  if (canvas && target) target.prepend(canvas);
}
