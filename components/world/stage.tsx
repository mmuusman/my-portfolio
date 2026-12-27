"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { StageLayer } from "./engine/engine";
import type { FormationId } from "./engine/types";
import { registerStage } from "./runtime";
import type { SceneEvents, SceneId, SceneStates } from "./scenes/states";

type StageProps<K extends SceneId> = {
  scene: K;
  state: SceneStates[K];
  layer?: StageLayer;
  /** Shape the particle swarm takes while this stage is in view. */
  formation?: FormationId;
  /** No background particles while this stage is on the page. */
  quiet?: boolean;
  /** Static artwork shown until the scene is drawing, and whenever WebGL is unavailable. */
  still?: ReactNode;
  className?: string;
  /** Messages from the scene, such as which way the camera has been turned. */
  onEvent?: (event: SceneEvents[K]) => void;
  children?: ReactNode;
};

/** The part of the page that a 3D scene is drawn into. */
export function Stage<K extends SceneId>({ scene, state, layer = "page", formation, quiet, still, className = "", onEvent, children }: StageProps<K>) {
  const element = useRef<HTMLDivElement>(null);
  const handle = useRef<ReturnType<typeof registerStage> | null>(null);
  const latest = useRef(state);
  const listener = useRef(onEvent);

  useEffect(() => {
    listener.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    latest.current = state;
    handle.current?.update(state);
  }, [state]);

  useEffect(() => {
    const stage = registerStage({ element: element.current!, scene, layer, formation, quiet, state: latest.current, emit: (event) => listener.current?.(event as SceneEvents[K]) });
    handle.current = stage;
    return () => {
      stage.dispose();
      handle.current = null;
    };
  }, [scene, layer, formation, quiet]);

  return (
    <div ref={element} data-stage={scene} className={`stage ${className}`}>
      {still ? <div className="stage-still">{still}</div> : null}
      {children}
    </div>
  );
}

/** Props that tie an element to a 3D anchor. x and y (percent) place it when the scene is not drawing. */
export const anchor = (id: string, x: number, y: number) => ({ "data-anchor": id, style: { "--x": `${x}%`, "--y": `${y}%` } as CSSProperties });
