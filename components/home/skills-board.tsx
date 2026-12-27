"use client";

import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { useState } from "react";
import { TechIcon } from "@/components/ui/tech-icon";
import { anchor, Stage } from "@/components/world/stage";
import { projects } from "@/data/projects";
import { skillLinks, skillUniverse, type SkillGroup } from "@/data/skills";
import { hubPoint } from "@/lib/geometry";
import Link from "next/link";

const groups = skillUniverse.map((group) => ({ id: group.id, skills: group.skills.map((skill) => skill.name) }));
const shorten = (name: string) => name.replace("Retrieval-Augmented Generation (RAG)", "RAG").replace("AI Application Development", "AI apps").replace("LLM API Integration", "LLM APIs").replace("Visual Studio Code", "VS Code");

function ConstellationStill({ active }: { active: string | null }) {
  const count = skillUniverse.length;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
      <ellipse cx="50" cy="48" rx="34" ry="36" stroke="var(--line)" vectorEffect="non-scaling-stroke" />
      {skillUniverse.map((group, i) => {
        const a = hubPoint(i, count);
        return <path key={group.id} d={`M50 48 L${a.x} ${a.y}`} stroke={active === group.id ? "var(--accent)" : "var(--line)"} strokeWidth={active === group.id ? 2 : 1} vectorEffect="non-scaling-stroke" />;
      })}
    </svg>
  );
}

/** The skills as a constellation that can be turned, with the same content as an ordinary list beside it. */
export function SkillsBoard({ layer = "page", stageClass = "h-[24rem] sm:h-[32rem] lg:h-[40rem]" }: { layer?: "page" | "overlay"; stageClass?: string }) {
  const [active, setActive] = useState<SkillGroup["id"] | null>(null);
  const [skillName, setSkillName] = useState<string | null>(null);
  const [reset, setReset] = useState(0);
  const [nudge, setNudge] = useState(0);
  const group = skillUniverse.find((item) => item.id === active);
  const skill = group?.skills.find((item) => item.name === skillName);
  const related = projects.filter((project) => skill?.projects?.includes(project.slug));

  const pick = (id: SkillGroup["id"] | null) => {
    setActive(id);
    setSkillName(null);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-10">
      <div className="relative min-w-0">
        <Stage scene="constellation" layer={layer} formation="clusters" state={{ groups, links: skillLinks, active, skill: skillName, reset, nudge }} still={<ConstellationStill active={active} />} className={`cursor-grab ${stageClass}`}>
          {skillUniverse.map((item, i) => {
            const { x, y } = hubPoint(i, skillUniverse.length);
            return (
              <button key={item.id} type="button" {...anchor(`g:${item.id}`, x, y)} aria-pressed={active === item.id} className={`node-label ${active && active !== item.id ? "opacity-55" : ""}`} onClick={() => pick(active === item.id ? null : item.id)}>
                {item.title}
              </button>
            );
          })}
          {group?.skills.map((item) => (
            <button key={item.name} type="button" data-anchor={`s:${item.name}`} aria-pressed={skillName === item.name} className="node-label star-label" onClick={() => setSkillName(item.name)}>
              {shorten(item.name)}
            </button>
          ))}
        </Stage>
        <div className="mt-3 flex justify-center gap-2">
          <button type="button" className="btn btn-line btn-small btn-icon" onClick={() => setNudge((n) => n - 1)} aria-label="Turn left">
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn btn-line btn-small"
            onClick={() => {
              pick(null);
              setReset((n) => n + 1);
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" /> Reset view
          </button>
          <button type="button" className="btn btn-line btn-small btn-icon" onClick={() => setNudge((n) => n + 1)} aria-label="Turn right">
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex min-w-0 flex-col lg:justify-center">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Skill categories">
          {skillUniverse.map((item) => (
            <button key={item.id} type="button" className="choice" aria-pressed={active === item.id} onClick={() => pick(active === item.id ? null : item.id)}>
              {item.title}
            </button>
          ))}
        </div>

        {group ? (
          <div className="mt-6">
            <h3 className="title text-2xl">{group.title}</h3>
            <p className="mt-1 text-muted">{group.description}</p>
            <ul className="mt-4 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {group.skills.map((item) => (
                <li key={item.name}>
                  <button type="button" className="choice h-full w-full !justify-start !whitespace-normal text-left" aria-pressed={skillName === item.name} onClick={() => setSkillName(item.name)}>
                    <TechIcon name={item.name} className="size-4 shrink-0 text-accent" />
                    {item.name}
                  </button>
                </li>
              ))}
            </ul>
            <div className="panel mt-4 min-h-[8.5rem] p-4" aria-live="polite">
              {skill ? (
                <>
                  <h4 className="font-medium">{skill.name}</h4>
                  <p className="mt-1.5 leading-6 text-muted">{skill.note}</p>
                  {related.length ? (
                    <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <span className="text-muted">Used in</span>
                      {related.map((project) => (
                        <Link key={project.slug} href={`/projects/${project.slug}`} className="link">
                          {project.title}
                        </Link>
                      ))}
                    </p>
                  ) : (
                    <p className="mt-3 text-sm text-muted">No public repository shows this one yet.</p>
                  )}
                </>
              ) : (
                <p className="text-muted">Choose a technology to see what it does and which projects use it.</p>
              )}
            </div>
          </div>
        ) : (
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {skillUniverse.map((item) => (
              <div key={item.id} className="grid grid-cols-[6.5rem_1fr] gap-4 py-3">
                <dt className="font-medium">{item.title}</dt>
                <dd className="text-sm leading-6 text-muted">{item.skills.map((entry) => entry.name).join(", ")}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
