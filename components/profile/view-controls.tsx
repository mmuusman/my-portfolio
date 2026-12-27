"use client";

import { Focus, Maximize2, Minus, Plus, RotateCcw, RotateCw, Sparkles, Undo2 } from "lucide-react";
import type { ReactNode } from "react";
import type { IdentityView } from "@/components/world/scenes/states";
import type { IdentityControls } from "./use-identity-view";

const VIEWS: { id: IdentityView; name: string }[] = [
  { id: "front", name: "Front" },
  { id: "side", name: "Side" },
  { id: "back", name: "Back" },
];

/** Everything a drag, a pinch or a key can do to the sculpture, as buttons. */
export function ViewControls({ controls, onExpand, className = "" }: { controls: IdentityControls; onExpand?: () => void; className?: string }) {
  const { state, pose, send } = controls;
  const icon = (label: string, art: ReactNode, onClick: () => void, disabled = false) => (
    <button type="button" className="btn btn-line btn-small btn-icon" aria-label={label} title={label} disabled={disabled} onClick={onClick}>
      {art}
    </button>
  );
  const changed = pose.moved || state.view !== "front" || state.focus || state.dissolved;
  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 ${className}`} role="group" aria-label="3D view">
      <div className="flex gap-1.5">
        {icon("Turn left", <RotateCcw className="size-4" aria-hidden="true" />, () => send({ kind: "turn", by: -0.6 }))}
        {icon("Turn right", <RotateCw className="size-4" aria-hidden="true" />, () => send({ kind: "turn", by: 0.6 }))}
        {icon("Zoom out", <Minus className="size-4" aria-hidden="true" />, () => send({ kind: "zoom", by: 0.16 }), !pose.canZoomOut)}
        {icon("Zoom in", <Plus className="size-4" aria-hidden="true" />, () => send({ kind: "zoom", by: -0.16 }), !pose.canZoomIn)}
        {icon("Reset view", <Undo2 className="size-4" aria-hidden="true" />, controls.reset, !changed)}
      </div>
      <div className="flex gap-1.5" role="group" aria-label="Side to look at">
        {VIEWS.map((item) => (
          <button key={item.id} type="button" className="choice" aria-pressed={state.view === item.id} onClick={() => controls.face(item.id)}>
            {item.name}
          </button>
        ))}
      </div>
      <div className="flex gap-1.5">
        <button type="button" className="choice" aria-pressed={state.dissolved} onClick={controls.toggleParticles}>
          <Sparkles className="size-4" aria-hidden="true" /> Particles
        </button>
        <button type="button" className="choice" aria-pressed={state.focus} onClick={controls.toggleFocus}>
          <Focus className="size-4" aria-hidden="true" /> Focus
        </button>
        {onExpand ? icon("Open in the immersive view", <Maximize2 className="size-4" aria-hidden="true" />, onExpand) : null}
      </div>
    </div>
  );
}
