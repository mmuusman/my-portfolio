"use client";

import { useEffect, useState, type RefObject } from "react";
import { useScrollControl } from "@/components/providers/smooth-scroll";
import { moveWorld } from "@/components/world/runtime";

/** Everything outside `element` stops taking focus and clicks. The site's dialogs live in a [data-keep] element, so they still open on top. */
function isolate(element: HTMLElement) {
  const held: HTMLElement[] = [];
  for (let node = element; node !== document.body && node.parentElement; node = node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling === node || !(sibling instanceof HTMLElement) || sibling.inert || sibling.matches("script, style, link, [data-keep]")) continue;
      sibling.inert = true;
      held.push(sibling);
    }
  }
  return () => held.forEach((item) => (item.inert = false));
}

/**
 * Lets one part of the page fill the window, and the screen where the browser
 * allows it. The element stays where it is in the document, because moving an
 * iframe would restart the page inside it.
 */
export function useExpanded(ref: RefObject<HTMLElement | null>) {
  const [expanded, setExpanded] = useState(false);
  const { stop, start } = useScrollControl();

  useEffect(() => {
    if (!expanded) return;
    const element = ref.current!;
    const root = document.documentElement;
    const release = isolate(element);
    root.dataset.expanded = "true";
    root.style.overflow = "hidden";
    stop();
    moveWorld(element);

    let filled = Boolean(document.fullscreenElement);
    const onFullscreen = () => {
      if (document.fullscreenElement) filled = true;
      else if (filled) setExpanded(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector("dialog[open]")) setExpanded(false);
    };
    document.addEventListener("fullscreenchange", onFullscreen);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreen);
      window.removeEventListener("keydown", onKey);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
      moveWorld(null);
      delete root.dataset.expanded;
      root.style.overflow = "";
      start();
      release();
    };
  }, [expanded, ref, stop, start]);

  const toggle = () => {
    if (!expanded && document.fullscreenEnabled) void document.documentElement.requestFullscreen().catch(() => {});
    setExpanded(!expanded);
  };
  return { expanded, toggle };
}
