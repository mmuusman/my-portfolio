"use client";

import Link from "next/link";
import type { IdentityZone, SceneStates } from "@/components/world/scenes/states";
import { anchor, Stage } from "@/components/world/stage";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { milestones } from "@/data/timeline";
import { aiSkills, contactPoints, engineeringGroups, identityBase, shortSkill, zones } from "@/lib/identity";
import { world } from "@/lib/world-store";
import { IdentityStill } from "./identity-still";
import type { IdentityControls } from "./use-identity-view";

type Props = {
  controls: IdentityControls;
  zone: IdentityZone | null;
  group: string | null;
  picked: string | null;
  network?: SceneStates["identity"]["network"];
  onZone: (zone: IdentityZone) => void;
  onGroup: (id: string) => void;
  onPick: (id: string | null) => void;
  layer?: "page" | "overlay";
  className?: string;
};

const year = (period: string) => period.match(/\d{4}/)?.[0] ?? "";

/** The full sculpture. Its labels are real buttons and links that follow their objects. */
export function IdentityStage({ controls, zone, group, picked, network = identityBase.network, onZone, onGroup, onPick, layer = "page", className = "" }: Props) {
  const { status } = world.useStore();
  const { focus } = controls.state;
  const live = status === "live";
  const skills = engineeringGroups.find((item) => item.id === group)?.skills ?? [];
  // Labels for places the scene is not showing are left out, so nobody can tab to them.
  const show = (id: IdentityZone | null) => !focus && zone === id;

  return (
    <div
      role="group"
      aria-label={live ? `3D portrait of ${profile.name}. Arrow keys turn it, plus and minus zoom, 0 resets.` : `Portrait of ${profile.name}`}
      tabIndex={live ? 0 : undefined}
      onKeyDown={controls.onKeyDown}
      className={`rounded-xl -outline-offset-2! ${className}`}
    >
      <Stage
        scene="identity"
        layer={layer}
        formation="identity"
        state={{ ...identityBase, variant: "full", ...controls.state, zone, group, picked, network }}
        onEvent={controls.setPose}
        still={<IdentityStill eager />}
        className="h-full cursor-grab overflow-clip!"
      >
        {show(null)
          ? zones.map((item) => (
              <button key={item.id} type="button" {...anchor(`z:${item.id}`, item.x, item.y)} className="node-label" onClick={() => onZone(item.id)}>
                {item.name}
              </button>
            ))
          : null}
        {show("engineering")
          ? engineeringGroups.map((item) => (
              <button key={item.id} type="button" data-anchor={`g:${item.id}`} aria-pressed={group === item.id} className={`node-label star-label ${group === item.id ? "" : "max-sm:hidden!"}`} onClick={() => onGroup(item.id)}>
                {item.title}
              </button>
            ))
          : null}
        {show("engineering")
          ? skills.map((skill) => (
              <button key={skill.name} type="button" data-anchor={`s:${skill.name}`} aria-pressed={picked === skill.name} className="node-label star-label" onClick={() => onPick(skill.name)}>
                {shortSkill(skill.name)}
              </button>
            ))
          : null}
        {show("ai")
          ? aiSkills.map((skill) => (
              <button key={skill.name} type="button" data-anchor={`m:${skill.name}`} aria-pressed={picked === skill.name} className="node-label star-label" onClick={() => onPick(skill.name)}>
                {shortSkill(skill.name)}
              </button>
            ))
          : null}
        {show("projects")
          ? projects.map((project) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}/studio`}
                data-anchor={`p:${project.slug}`}
                data-active={picked === project.slug || undefined}
                className="node-label star-label"
                aria-label={`${project.short}: enter the studio`}
                draggable={false}
                onPointerEnter={(event) => event.pointerType === "mouse" && onPick(project.slug)}
                onPointerLeave={() => onPick(null)}
                onFocus={() => onPick(project.slug)}
                onBlur={() => onPick(null)}
              >
                {project.short}
              </Link>
            ))
          : null}
        {show("experience")
          ? milestones.map((item) => (
              <button key={item.id} type="button" data-anchor={`t:${item.id}`} aria-pressed={picked === item.id} aria-label={`${item.title}, ${item.period}`} className="node-label star-label tabular-nums" onClick={() => onPick(item.id)}>
                {year(item.period)}
              </button>
            ))
          : null}
        {show("connect")
          ? contactPoints.map((point) => (
              <a key={point.id} href={point.href} data-anchor={`c:${point.id}`} className="node-label star-label" draggable={false} {...(point.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {point.name}
                {point.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
              </a>
            ))
          : null}
      </Stage>
    </div>
  );
}
