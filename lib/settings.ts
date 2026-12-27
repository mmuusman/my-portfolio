import { createStore } from "@/lib/store";

export type QualitySetting = "auto" | "cinematic" | "balanced" | "lite";
export type Settings = { quality: QualitySetting; reduceMotion: boolean; sound: boolean };

const KEY = "mmu-settings";
const defaults: Settings = { quality: "auto", reduceMotion: false, sound: false };

export const settings = createStore<Settings>(defaults);

/** Reads saved preferences. Called once on the client after hydration. */
export function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Settings>;
    settings.set({
      quality: saved.quality === "cinematic" || saved.quality === "balanced" || saved.quality === "lite" ? saved.quality : "auto",
      reduceMotion: saved.reduceMotion === true,
    });
  } catch {
    /* storage is blocked or corrupt: keep the defaults */
  }
}

/** Sound is never saved: every visit starts silent. */
export function updateSettings(patch: Partial<Settings>) {
  settings.set(patch);
  const { quality, reduceMotion } = settings.get();
  if (patch.reduceMotion !== undefined) document.documentElement.toggleAttribute("data-reduce-motion", reduceMotion);
  try {
    localStorage.setItem(KEY, JSON.stringify({ quality, reduceMotion }));
  } catch {
    /* preferences still apply to this visit */
  }
}

export function prefersReducedMotion() {
  return settings.get().reduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Glides to the top, or jumps there when the visitor prefers reduced motion. */
export const scrollToTop = () => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "instant" : "smooth" });
