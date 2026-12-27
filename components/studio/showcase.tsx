"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ArchitectureBoard } from "@/components/home/architecture-board";
import { EngineStage } from "@/components/home/hero-stage";
import { SkillsBoard } from "@/components/home/skills-board";
import { PortalsBoard } from "@/components/projects/portals-board";
import { Tabs, tabPanel } from "@/components/ui/tabs";
import type { Previews } from "@/lib/previews";

const NetworkLab = dynamic(() => import("@/components/lab/network-lab").then((module) => module.NetworkLab), {
  loading: () => <p className="p-6 text-muted">Loading the lab…</p>,
});

const PARTS = [
  { id: "engine", name: "Neural Engine", source: "components/world/scenes/engine-core.ts", about: "The homepage's centrepiece. Four modules stand for the parts of a full-stack product. Move the pointer over it, or select a module." },
  { id: "skills", name: "Skills", source: "components/home/skills-board.tsx", about: "Technologies grouped as a constellation. A line joins two that are used together in a project." },
  { id: "architecture", name: "Architecture", source: "components/home/architecture-board.tsx", about: "Follow one request through a system, or select any part to read what it does." },
  { id: "portals", name: "Portals", source: "components/projects/portals-board.tsx", about: "One gate for each project. The open one shows its interface." },
  { id: "lab", name: "AI Lab", source: "components/lab/network-lab.tsx", about: "A small neural network with 51 weights and biases that trains in your browser." },
] as const;
type PartId = (typeof PARTS)[number]["id"];

/** Real parts of this site, one at a time. Rendering them here, rather than framing the site, keeps it to one page and one WebGL context. */
export function Showcase({ previews }: { previews: Previews }) {
  const [id, setId] = useState<PartId>("engine");
  const part = PARTS.find((item) => item.id === id)!;
  return (
    <div className="@container p-4 sm:p-7">
      <Tabs label="Part of the site" name="part" value={id} onChange={setId} items={PARTS.map(({ id, name }) => ({ id, name }))} />
      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
        <p className="max-w-2xl leading-7 text-muted">{part.about}</p>
        <p className="font-mono text-[13px] text-muted [overflow-wrap:anywhere]">{part.source}</p>
      </div>
      <div {...tabPanel("part", id)} className="mt-6">
        {id === "engine" ? <EngineStage className="h-[24rem] @xl:h-[32rem] @4xl:h-[40rem]" /> : null}
        {id === "skills" ? <SkillsBoard /> : null}
        {id === "architecture" ? <ArchitectureBoard /> : null}
        {id === "portals" ? <PortalsBoard previews={previews} /> : null}
        {id === "lab" ? <NetworkLab /> : null}
      </div>
    </div>
  );
}
