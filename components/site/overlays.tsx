"use client";

import { ArrowUp, Sparkles, WifiOff } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CursorRing } from "@/components/site/cursor-ring";
import type { Previews } from "@/lib/previews";
import { settings } from "@/lib/settings";
import { attachSound } from "@/lib/sound";
import { askAssistant, ui } from "@/lib/ui-store";

// Each overlay downloads the first time it is opened.
const CommandPalette = dynamic(() => import("@/components/site/command-palette").then((module) => module.CommandPalette), { ssr: false });
const ImmersiveView = dynamic(() => import("@/components/site/immersive-view").then((module) => module.ImmersiveView), { ssr: false });
const Assistant = dynamic(() => import("@/components/site/assistant").then((module) => module.Assistant), { ssr: false });

/** True from the first time `open` is true, so a closed overlay keeps its state. */
function useOpened(open: boolean) {
  const [opened, setOpened] = useState(open);
  if (open && !opened) setOpened(true);
  return opened || open;
}

const onNetwork = (notify: () => void) => {
  window.addEventListener("online", notify);
  window.addEventListener("offline", notify);
  return () => {
    window.removeEventListener("online", notify);
    window.removeEventListener("offline", notify);
  };
};
const onScroll = (notify: () => void) => {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
};

export function Overlays({ previews }: { previews: Previews }) {
  const { palette, immersive, assistant } = ui.useStore();
  const { reduceMotion } = settings.useStore();
  const pathname = usePathname();
  const online = useSyncExternalStore(onNetwork, () => navigator.onLine, () => true);
  // Past the first screen the buttons shrink into the page margin, clear of the text.
  const scrolled = useSyncExternalStore(onScroll, () => window.scrollY > window.innerHeight * 0.4, () => false);
  const far = useSyncExternalStore(onScroll, () => window.scrollY > window.innerHeight * 1.2, () => false);
  const showPalette = useOpened(palette);
  const showImmersive = useOpened(immersive !== null);
  const showAssistant = useOpened(assistant);

  useEffect(() => attachSound(), []);
  useEffect(() => ui.set({ palette: false, immersive: null, about: null }), [pathname]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        ui.set({ palette: !ui.get().palette });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="no-print">
      <CursorRing />
      {assistant ? null : (
        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 flex flex-col items-end gap-2 sm:right-6">
          {far ? (
            <button type="button" className="btn btn-line btn-icon bg-surface! max-sm:hidden" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })}>
              <ArrowUp className="size-5" aria-hidden="true" />
            </button>
          ) : null}
          <button id="assistant-button" type="button" className={`btn btn-line border-accent/50! bg-surface! shadow-(--lift) ${scrolled ? "btn-icon" : "max-sm:w-[2.875rem] max-sm:p-0"}`} aria-haspopup="dialog" onClick={() => askAssistant()}>
            <Sparkles className={`text-accent ${scrolled ? "size-5" : "size-4"}`} aria-hidden="true" /> <span className={scrolled ? "sr-only" : "max-sm:sr-only"}>Ask the AI</span>
          </button>
        </div>
      )}
      <div role="status">
        {online ? null : (
          <p className="fixed inset-x-4 bottom-20 z-50 mx-auto flex w-fit items-center gap-3 rounded-lg border border-line-strong bg-surface px-4 py-2.5 text-sm shadow-(--lift)">
            <WifiOff className="size-4 shrink-0 text-bad" aria-hidden="true" /> You are offline. The labs still work; the assistant and contact form need a connection.
          </p>
        )}
      </div>
      {showPalette ? <CommandPalette /> : null}
      {showImmersive ? <ImmersiveView previews={previews} /> : null}
      {showAssistant ? <Assistant /> : null}
    </div>
  );
}
