import { createStore } from "@/lib/store";

export type Tier = "cinematic" | "balanced";
/**
 * off: static artwork (Lite, no WebGL, or not started). loading: engine downloading.
 * live: WebGL is drawing. lost: the browser took the context away.
 */
export type WorldStatus = "off" | "loading" | "live" | "lost";

export const world = createStore<{ status: WorldStatus; tier: Tier | null; reason: string | null }>({
  status: "off",
  tier: null,
  reason: null,
});
