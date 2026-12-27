"use client";

import { useEffect } from "react";
import { loadSettings } from "@/lib/settings";
import { watchTheme } from "@/lib/theme";

const soon = (run: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(run, { timeout: 1500 }) : setTimeout(run, 60));

/**
 * Lays out the deferred sections one per idle moment, so the first paint is quick
 * and no single step blocks input. Any interaction finishes the job at once,
 * because a jump to a section needs every height above it to be real.
 */
function showDeferred() {
  const root = document.documentElement;
  const finish = () => root.setAttribute("data-show", "");
  const next = () => {
    const section = document.querySelector(".defer:not([data-shown])");
    if (!section || root.hasAttribute("data-show")) return finish();
    section.setAttribute("data-shown", "");
    soon(next);
  };
  const start = () => soon(next);
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
  const events = ["pointerdown", "keydown"] as const;
  events.forEach((name) => window.addEventListener(name, finish, { once: true, capture: true }));
  return () => {
    window.removeEventListener("load", start);
    events.forEach((name) => window.removeEventListener(name, finish, { capture: true }));
  };
}

/** Loads saved preferences once the page is interactive. */
export function Preferences() {
  useEffect(() => {
    loadSettings();
    const stopTheme = watchTheme();
    const stopDeferred = showDeferred();
    return () => {
      stopTheme();
      stopDeferred();
    };
  }, []);
  return null;
}
