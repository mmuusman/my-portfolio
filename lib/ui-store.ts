import type { SceneId } from "@/components/world/scenes/states";
import { concierge } from "@/lib/ai/chat";
import type { ChatContext } from "@/lib/ai/contract";
import { createStore } from "@/lib/store";

/** Scenes offered in the immersive view. */
export type ImmersiveScene = Extract<SceneId, "engine" | "identity" | "architecture" | "constellation" | "portals" | "timeline">;

/** Overlays that can be opened from several places. */
export const ui = createStore<{ palette: boolean; assistant: boolean; /** What the assistant was opened about. */ about: ChatContext | null; immersive: ImmersiveScene | null }>({ palette: false, assistant: false, about: null, immersive: null });

export const openPalette = () => ui.set({ palette: true });
export const openImmersive = (scene: ImmersiveScene) => ui.set({ immersive: scene, palette: false });

/** Opens the assistant, and asks a question straight away if one is given. */
export function askAssistant(question?: string, context?: ChatContext) {
  ui.set({ assistant: true, about: context ?? null, palette: false, immersive: null });
  if (question) concierge.send(question, context);
}
