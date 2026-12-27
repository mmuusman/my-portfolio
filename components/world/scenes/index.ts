import type { SceneFactory } from "../engine/types";
import type { SceneId } from "./states";

type Loader = () => Promise<{ default: SceneFactory }>;
const load = (loader: () => Promise<{ default: unknown }>) => loader as Loader;

/** Each scene is its own chunk and downloads only when a stage asks for it. */
export const sceneLoaders: Record<SceneId, Loader> = {
  engine: load(() => import("./engine-core")),
  identity: load(() => import("./identity")),
  architecture: load(() => import("./architecture")),
  constellation: load(() => import("./constellation")),
  portals: load(() => import("./portals")),
  timeline: load(() => import("./timeline")),
  network: load(() => import("./network")),
  searchtree: load(() => import("./search-tree")),
  finale: load(() => import("./finale")),
};
