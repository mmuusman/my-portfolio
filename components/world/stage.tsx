"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { StageLayer } from "./engine/engine";
import type { FormationId } from "./engine/types";
import { registerStage } from "./runtime";
import type { SceneId, SceneStates } from "./scenes/states";

type StageProps<K extends SceneId> = {
  scene: K;
  state: SceneStates[K];
  layer?: StageLayer;
  /** Shape the particle swarm takes while this stage is in view. */
  formation?: FormationId;
  /** Static artwork shown until the scene is drawing, and whenever WebGL is unavailable. */
  still?: ReactNode;
  className?: string;
  children?: ReactNode;
};

/** The part of the page that a 3D scene is drawn into. */
export function Stage<K extends SceneId>({ scene, state, layer = "page", formation, still, className = "", children }: StageProps<K>) {
  const element = useRef<HTMLDivElement>(null);
  const handle = useRef<ReturnType<typeof registerStage> | null>(null);
  const latest = useRef(state);

  useEffect(() => {
    latest.current = state;
    handle.current?.update(state);
  }, [state]);

  useEffect(() => {
    const stage = registerStage({ element: element.current!, scene, layer, formation, state: latest.current, emit: () => {} });
    handle.current = stage;
    return () => {
      stage.dispose();
      handle.current = null;
    };
  }, [scene, layer, formation]);

  return (
    <div ref={element} data-stage={scene} className={`stage ${className}`}>
      {still ? <div className="stage-still">{still}</div> : null}
      {children}
    </div>
  );
}

/** Props that tie an element to a 3D anchor. x and y (percent) place it when the scene is not drawing. */
export const anchor = (id: string, x: number, y: number) => ({ "data-anchor": id, style: { "--x": `${x}%`, "--y": `${y}%` } as CSSProperties });
