"use client";

import { SlidersHorizontal } from "lucide-react";
import { useId } from "react";
import { settings, updateSettings, type QualitySetting } from "@/lib/settings";
import { world } from "@/lib/world-store";

const QUALITY: { id: QualitySetting; name: string; about: string }[] = [
  { id: "auto", name: "Automatic", about: "Picks a level for this device and adapts" },
  { id: "cinematic", name: "Cinematic", about: "Full detail and particle count" },
  { id: "balanced", name: "Balanced", about: "Lighter materials, fewer particles" },
  { id: "lite", name: "Lite", about: "No 3D. Drawings and text only" },
];

function status({ status, tier, reason }: ReturnType<typeof world.get>) {
  if (status === "live") return `Drawing in ${tier === "cinematic" ? "Cinematic" : "Balanced"} quality.${reason ? ` ${reason}.` : ""}`;
  if (status === "loading") return "Loading the 3D engine…";
  if (status === "lost") return "The browser paused 3D graphics. Showing drawings instead.";
  return reason ? `Showing drawings: ${reason.charAt(0).toLowerCase()}${reason.slice(1)}.` : "3D starts when a scene is on screen.";
}

function Switch({ label, about, checked, onChange }: { label: string; about: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex min-h-12 items-center gap-4">
      <label htmlFor={id} className="flex-1 cursor-pointer">
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-[13px] text-muted">{about}</span>
      </label>
      <input id={id} type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} className="switch" />
    </div>
  );
}

/** Quality, motion and sound. Uses the browser's own popover, which closes on Escape and outside clicks. */
export function SettingsMenu() {
  const { quality, reduceMotion, sound } = settings.useStore();
  const state = world.useStore();
  return (
    <>
      <button type="button" popoverTarget="settings" className="btn btn-line btn-small btn-icon" aria-label="Display and sound settings">
        <SlidersHorizontal className="size-4" aria-hidden="true" />
      </button>
      <div id="settings" popover="auto" role="dialog" aria-label="Display and sound settings" className="fixed inset-auto right-3 top-[4.5rem] m-0 max-h-[calc(100dvh-6rem)] w-[min(21rem,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border border-line-strong bg-surface p-4 text-foreground shadow-(--lift) sm:right-6" data-lenis-prevent>
        <fieldset>
          <legend className="text-sm font-medium">3D quality</legend>
          <div className="mt-2 space-y-1">
            {QUALITY.map((option) => (
              <label key={option.id} className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 hover:bg-surface-2">
                <input type="radio" name="quality" value={option.id} checked={quality === option.id} onChange={() => updateSettings({ quality: option.id })} className="mt-1 size-4 accent-(--accent)" />
                <span>
                  <span className="block text-sm font-medium">{option.name}</span>
                  <span className="block text-[13px] text-muted">{option.about}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="mt-2 rounded-lg bg-surface-2 px-3 py-2 text-[13px] leading-5 text-muted" role="status">
          {status(state)}
        </p>
        <div className="mt-3 border-t border-line pt-2">
          <Switch label="Reduce motion" about="Still scenes, no smooth scrolling" checked={reduceMotion} onChange={(value) => updateSettings({ reduceMotion: value })} />
          <Switch label="Sound" about="Quiet interface sounds. Off on every visit" checked={sound} onChange={(value) => updateSettings({ sound: value })} />
        </div>
      </div>
    </>
  );
}
