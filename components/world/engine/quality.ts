import type { Tier } from "@/lib/world-store";

export type Preset = {
  tier: Tier;
  maxDpr: number;
  swarm: number;
  /** Multiplies segment counts of curved geometry. */
  detail: number;
  /** Clearcoat and thin-film iridescence on metals. */
  richMaterials: boolean;
  antialias: boolean;
};

export const presets: Record<Tier, Preset> = {
  cinematic: { tier: "cinematic", maxDpr: 2, swarm: 14000, detail: 1, richMaterials: true, antialias: true },
  balanced: { tier: "balanced", maxDpr: 1.5, swarm: 5000, detail: 0.6, richMaterials: false, antialias: true },
};

type NavigatorHints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

/** Picks a starting tier for "Auto". Returns null when static artwork is the better choice. */
export function detectTier(): { tier: Tier | null; reason: string | null } {
  const nav = navigator as NavigatorHints;
  if (window.self !== window.top) return { tier: null, reason: "The page is shown inside a preview frame" };
  if (nav.connection?.saveData) return { tier: null, reason: "Data saver is on" };

  const probe = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!probe) return { tier: null, reason: "Hardware-accelerated WebGL is not available" };
  const info = probe.getExtension("WEBGL_debug_renderer_info");
  const gpu = String(probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER));
  probe.getExtension("WEBGL_lose_context")?.loseContext();
  if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) return { tier: null, reason: "This browser renders WebGL in software" };

  const small = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
  const modest = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  return { tier: small || modest ? "balanced" : "cinematic", reason: null };
}

/** WebGL 2 in any form, used when the visitor asks for a tier explicitly. */
export function hasWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}
