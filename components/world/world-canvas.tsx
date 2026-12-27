"use client";

import { useEffect, useRef } from "react";
import { attachWorld } from "./runtime";

/** Holds the one WebGL canvas, fixed behind the page content. */
export function WorldCanvas() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => attachWorld(host.current!), []);
  return <div ref={host} className="world" aria-hidden="true" />;
}
