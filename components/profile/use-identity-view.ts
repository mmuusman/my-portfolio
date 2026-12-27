"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import type { IdentityCommand, IdentityEvent, IdentityView } from "@/components/world/scenes/states";

type Order = { kind: "turn" | "tilt" | "zoom"; by: number } | { kind: "reset" };

const KEYS: Record<string, Order> = {
  ArrowLeft: { kind: "turn", by: -0.4 },
  ArrowRight: { kind: "turn", by: 0.4 },
  ArrowUp: { kind: "tilt", by: -0.12 },
  ArrowDown: { kind: "tilt", by: 0.12 },
  "+": { kind: "zoom", by: -0.16 },
  "=": { kind: "zoom", by: -0.16 },
  "-": { kind: "zoom", by: 0.16 },
  "0": { kind: "reset" },
};

/** Camera, focus and particle state of one identity sculpture, with everything needed to control it. */
export function useIdentityView() {
  const [view, setView] = useState<IdentityView>("front");
  const [focus, setFocus] = useState(false);
  const [dissolved, setDissolved] = useState(false);
  const [command, setCommand] = useState<IdentityCommand | null>(null);
  const [pose, setPose] = useState<IdentityEvent>({ moved: false, canZoomIn: true, canZoomOut: true });
  const send = (order: Order) => setCommand((last) => ({ ...order, id: (last?.id ?? 0) + 1 }));

  useEffect(() => {
    if (!focus) return;
    const leave = (event: globalThis.KeyboardEvent) => {
      // A dialog on top answers Escape first.
      if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector("dialog[open]")) setFocus(false);
    };
    window.addEventListener("keydown", leave);
    return () => window.removeEventListener("keydown", leave);
  }, [focus]);

  return {
    state: { view, focus, dissolved, command },
    pose,
    setPose,
    send,
    face(next: IdentityView) {
      setView(next);
      // Pressing the side that is already chosen squares it up again after a drag.
      if (next === view) send({ kind: "reset" });
    },
    reset() {
      setView("front");
      setFocus(false);
      setDissolved(false);
      send({ kind: "reset" });
    },
    toggleFocus: () => setFocus(!focus),
    toggleParticles: () => setDissolved(!dissolved),
    onKeyDown(event: KeyboardEvent) {
      const order = KEYS[event.key];
      // Only when the scene itself has focus, so the page and the labels inside keep their keys.
      if (!order || event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      send(order);
    },
  };
}

export type IdentityControls = ReturnType<typeof useIdentityView>;
