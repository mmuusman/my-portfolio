"use client";

import { useState } from "react";
import type { IdentityZone } from "@/components/world/scenes/states";
import { milestones } from "@/data/timeline";
import { aiSkills, engineeringGroups, zones } from "@/lib/identity";
import { projectBySlug } from "@/data/projects";
import { IdentityStage } from "./identity-stage";
import { useIdentityView } from "./use-identity-view";
import { ViewControls } from "./view-controls";

/** One line about whatever is selected, since the immersive view has no text panel. */
function caption(zone: IdentityZone | null, group: string, picked: string | null) {
  const skill = [...aiSkills, ...engineeringGroups.flatMap((item) => item.skills)].find((item) => item.name === picked);
  if (skill) return [skill.name, skill.note];
  if (zone === "experience") {
    const item = milestones.find((entry) => entry.id === picked) ?? milestones[0];
    return [item.title, `${item.place}, ${item.period}`];
  }
  if (zone === "projects" && picked) return [projectBySlug(picked)!.title, projectBySlug(picked)!.tags.join(", ")];
  if (zone === "engineering") return [engineeringGroups.find((item) => item.id === group)!.title, "Choose a technology to see what it does."];
  const place = zones.find((item) => item.id === zone);
  return place ? [place.name, place.about] : ["The human behind the code", "Drag to turn, scroll or pinch to zoom, and choose a part to open."];
}

/** The identity sculpture at full size, with the wheel free to zoom because there is no page to scroll. */
export function IdentityImmersive() {
  const [zone, setZone] = useState<IdentityZone | null>(null);
  const [group, setGroup] = useState<string>(engineeringGroups[0].id);
  const [picked, setPicked] = useState<string | null>(null);
  const controls = useIdentityView();
  const open = (next: IdentityZone | null) => {
    setZone(next);
    setPicked(null);
  };
  const [title, text] = caption(zone, group, picked);
  return (
    <div className="flex h-full min-h-[26rem] flex-col pb-4">
      <IdentityStage
        controls={controls}
        zone={zone}
        group={group}
        picked={zone === "experience" ? (picked ?? milestones[0].id) : picked}
        onZone={open}
        onGroup={(id) => {
          setGroup(id);
          setPicked(null);
        }}
        onPick={setPicked}
        layer="overlay"
        className="min-h-0 flex-1"
      />
      <div className="px-4 text-center" aria-live="polite">
        <p className="title text-lg">{title}</p>
        <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-muted">{text}</p>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2 px-4" role="group" aria-label="Part of the profile">
        {[{ id: null, name: "Overview" }, ...zones].map((item) => (
          <button key={item.name} type="button" className="choice" aria-pressed={zone === item.id} onClick={() => open(item.id)}>
            {item.name}
          </button>
        ))}
      </div>
      <ViewControls controls={controls} className="px-4 pt-3" />
    </div>
  );
}
