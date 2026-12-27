"use client";

import { useState, type ReactNode } from "react";
import type { IdentityZone } from "@/components/world/scenes/states";
import { tabPanel, Tabs } from "@/components/ui/tabs";
import { milestones } from "@/data/timeline";
import { engineeringGroups, zones } from "@/lib/identity";
import { openImmersive } from "@/lib/ui-store";
import { setHash, useHash } from "@/lib/use-hash";
import { world } from "@/lib/world-store";
import { IdentityStage } from "./identity-stage";
import { useIdentityView } from "./use-identity-view";
import { useNetwork } from "./use-network";
import { ViewControls } from "./view-controls";
import { AiPanel, ConnectPanel, EngineeringPanel, ExperiencePanel, OverviewPanel, ProjectsPanel } from "./zone-panels";

type Tab = IdentityZone | "overview";
const TABS: { id: Tab; name: string }[] = [
  { id: "overview", name: "Overview" },
  { id: "engineering", name: "Engineering" },
  { id: "ai", name: "AI" },
  { id: "projects", name: "Projects" },
  { id: "experience", name: "Experience" },
  { id: "connect", name: "Connect" },
];

/** The profile: a sculpture to explore, and the same facts as ordinary text beside it. The open zone is in the address. */
export function ProfileUniverse({ header }: { header: ReactNode }) {
  const hash = useHash();
  const zone = zones.find((item) => item.id === hash)?.id ?? null;
  const [group, setGroup] = useState(engineeringGroups[0].id as string);
  const [picked, setPicked] = useState<string | null>(null);
  const controls = useIdentityView();
  const demo = useNetwork();
  const { status, reason } = world.useStore();
  // "off" without a reason only means that nothing has started yet.
  const drawings = status === "lost" || (status === "off" && reason !== null);

  const open = (next: Tab) => {
    setPicked(null);
    setHash(next === "overview" ? "" : next);
    if (controls.state.focus) controls.toggleFocus();
  };
  const chooseGroup = (id: string) => {
    setGroup(id);
    setPicked(null);
  };
  const shown = zone === "experience" ? (picked ?? milestones[0].id) : picked;

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)]">
      <div className="px-5 pt-24 sm:px-10 sm:pt-28 lg:pl-[max(2.5rem,calc((100vw-84rem)/2+2.5rem))] lg:pr-4">{header}</div>

      <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:pb-5 lg:pt-16">
          <IdentityStage controls={controls} zone={zone} group={group} picked={shown} network={demo.scene} onZone={open} onGroup={chooseGroup} onPick={setPicked} className="h-[min(118vw,66svh)] lg:h-auto lg:min-h-0 lg:flex-1" />
          {drawings ? (
            <p className="px-5 pt-3 text-center text-sm text-muted">3D is off on this device, so this is a drawing. Everything it holds is in the text.</p>
          ) : (
            <ViewControls controls={controls} onExpand={() => openImmersive("identity")} className="px-4 pt-3 lg:pr-44" />
          )}
        </div>
      </div>

      <div className="px-5 pb-24 pt-8 sm:px-10 lg:pl-[max(2.5rem,calc((100vw-84rem)/2+2.5rem))] lg:pr-4">
        <Tabs label="Parts of the profile" items={TABS} value={zone ?? "overview"} onChange={open} name="profile" />
        <div {...tabPanel("profile", zone ?? "overview")} className="mt-7 rounded-lg">
          {zone === null ? <OverviewPanel onZone={open} /> : null}
          {zone === "engineering" ? <EngineeringPanel group={group} picked={picked} onGroup={chooseGroup} onPick={setPicked} /> : null}
          {zone === "ai" ? <AiPanel picked={picked} onPick={setPicked} demo={demo} /> : null}
          {zone === "projects" ? <ProjectsPanel onPick={setPicked} /> : null}
          {zone === "experience" ? <ExperiencePanel picked={shown} onPick={setPicked} /> : null}
          {zone === "connect" ? <ConnectPanel /> : null}
        </div>
      </div>
    </div>
  );
}
