"use client";

import { ArrowRight, Award, BriefcaseBusiness, ChevronLeft, ChevronRight, GraduationCap, MonitorPlay, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ContactLinks } from "@/components/contact/contact-links";
import { SkillChoices, SkillNote } from "@/components/home/skill-detail";
import type { IdentityZone } from "@/components/world/scenes/states";
import { systems } from "@/data/architectures";
import { education, roles } from "@/data/experience";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { milestones, type MilestoneKind } from "@/data/timeline";
import { aiSkills, engineeringGroups, zones } from "@/lib/identity";
import { settings, updateSettings, type QualitySetting } from "@/lib/settings";
import { askAssistant } from "@/lib/ui-store";
import type { NetworkDemo } from "./use-network";

const Title = ({ children, text }: { children: ReactNode; text: string }) => (
  <>
    <h2 className="title text-2xl">{children}</h2>
    <p className="mt-2 leading-7 text-muted">{text}</p>
  </>
);

const Row = ({ href, title, text }: { href: string; title: string; text: string }) => (
  <Link href={href} className="group flex items-center gap-4 py-3 transition-colors hover:text-accent">
    <span className="min-w-0 flex-1">
      <span className="block font-medium">{title}</span>
      <span className="block text-sm leading-6 text-muted">{text}</span>
    </span>
    <ArrowRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent" aria-hidden="true" />
  </Link>
);

const QUALITY: { id: QualitySetting; name: string }[] = [
  { id: "auto", name: "Automatic" },
  { id: "cinematic", name: "Cinematic" },
  { id: "balanced", name: "Balanced" },
  { id: "lite", name: "Lite" },
];

export function OverviewPanel({ onZone }: { onZone: (zone: IdentityZone) => void }) {
  const { quality } = settings.useStore();
  const study = education[0];
  const role = roles[0];
  return (
    <div>
      <p className="leading-7 text-muted">{profile.intro}</p>
      <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
        {[
          ["Based in", profile.location],
          ["Studying", `${study.credential}, ${study.school}, ${study.period}`],
          ["Latest role", `${role.title}, ${role.company}, ${role.period}`],
        ].map(([term, value]) => (
          <div key={term} className="grid grid-cols-[6rem_1fr] gap-4 py-3">
            <dt className="text-muted">{term}</dt>
            <dd className="font-medium leading-6">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="title mt-8 text-lg">Look closer</h2>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {zones.map((zone) => (
          <li key={zone.id}>
            <button type="button" onClick={() => onZone(zone.id)} className="group flex w-full items-center gap-4 py-3 text-left transition-colors hover:text-accent">
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{zone.name}</span>
                <span className="block text-sm leading-6 text-muted">{zone.about}</span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <fieldset className="mt-8">
        <legend className="text-sm text-muted">3D quality</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {QUALITY.map((item) => (
            <button key={item.id} type="button" className="choice" aria-pressed={quality === item.id} onClick={() => updateSettings({ quality: item.id })}>
              {item.name}
            </button>
          ))}
        </div>
      </fieldset>
      <p className="mt-6 text-sm leading-6 text-muted">The portrait is a real photograph in layers of light and glass. It is not a 3D scan.</p>
    </div>
  );
}

export function EngineeringPanel({ group, picked, onGroup, onPick }: { group: string; picked: string | null; onGroup: (id: string) => void; onPick: (id: string) => void }) {
  const open = engineeringGroups.find((item) => item.id === group) ?? engineeringGroups[0];
  return (
    <div className="@container">
      <Title text="Interfaces, APIs, data and the tools around them. Choose a group, then a technology.">Software Engineering</Title>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Skill group">
        {engineeringGroups.map((item) => (
          <button key={item.id} type="button" className="choice" aria-pressed={item.id === open.id} onClick={() => onGroup(item.id)}>
            {item.title}
          </button>
        ))}
      </div>
      <h3 className="mt-6 font-medium">{open.description}</h3>
      <div className="mt-3 space-y-4">
        <SkillChoices skills={open.skills} picked={picked} onPick={onPick} />
        <SkillNote skill={open.skills.find((skill) => skill.name === picked)} prompt="Choose a technology to see what it does and where I used it." />
      </div>
      <h3 className="title mt-8 text-lg">Architectures to step through</h3>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {projects.flatMap((project) => {
          const system = systems.find((item) => item.id === project.caseStudy.system);
          return system ? [<li key={project.slug}><Row href={`/projects/${project.slug}#system-title`} title={project.title} text={`${system.nodes.length} parts, read from the repository`} /></li>] : [];
        })}
        <li>
          <Row href="/lab#builder" title="Build your own" text="Connect parts and have the design checked" />
        </li>
      </ul>
    </div>
  );
}

export function AiPanel({ picked, onPick, demo }: { picked: string | null; onPick: (id: string) => void; demo: NetworkDemo }) {
  return (
    <div className="@container">
      <Title text="Language models inside products: grounded in records, called from a server, with limits and a fallback.">AI Integration</Title>
      <div className="mt-5 space-y-4">
        <SkillChoices skills={aiSkills} picked={picked} onPick={onPick} />
        <SkillNote skill={aiSkills.find((skill) => skill.name === picked)} prompt="Choose a capability to see what it means and which project has it." />
      </div>

      <h3 className="title mt-8 text-lg">A network that learns</h3>
      <p className="mt-1.5 text-sm leading-6 text-muted">The lines around the portrait are the weights of a real 2-4-4-1 network. Train it to tell whether the two inputs have different signs. It is a teaching model, not a view inside Gemini.</p>
      <div className="panel mt-4 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-solid btn-small" onClick={demo.toggle} disabled={demo.learned && !demo.running}>
            {demo.running ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />} {demo.running ? "Pause" : "Train"}
          </button>
          <button type="button" className="btn btn-line btn-small" onClick={demo.forget} disabled={demo.epoch === 0}>
            <RotateCcw className="size-4" aria-hidden="true" /> Forget
          </button>
          <p className="ml-auto text-sm tabular-nums text-muted">
            {Math.round(demo.accuracy * 100)}% correct after {demo.epoch.toLocaleString("en-US")} passes
          </p>
        </div>
        <div className="mt-3 space-y-1">
          {(["First input", "Second input"] as const).map((name, i) => (
            <label key={name} className="flex items-center gap-3 text-sm text-muted">
              <span className="w-24 shrink-0">{name}</span>
              <input type="range" min={-1} max={1} step={0.02} value={demo.input[i]} onChange={(event) => demo.setInput(i ? [demo.input[0], Number(event.target.value)] : [Number(event.target.value), demo.input[1]])} className="h-8 min-w-0 flex-1 accent-(--accent)" />
              <span className="w-10 text-right tabular-nums">{demo.input[i].toFixed(2)}</span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-sm">
          It says: <strong className="font-medium">{demo.answer > 0.5 ? "different signs" : "same sign"}</strong> <span className="text-muted">({Math.round(Math.max(demo.answer, 1 - demo.answer) * 100)}% sure)</span>
        </p>
      </div>

      <h3 className="title mt-8 text-lg">Working examples</h3>
      <button type="button" className="btn btn-line btn-small mt-3" onClick={() => askAssistant()}>
        <Sparkles className="size-4 text-accent" aria-hidden="true" /> Ask this site&apos;s assistant
      </button>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        <li>
          <Row href="/projects/rovado" title="Rovado's support assistant" text="Answers from the store's own products and policies" />
        </li>
        <li>
          <Row href="/projects/ai-labs-python/studio" title="AI Labs studio" text="Search and agents you can run step by step" />
        </li>
        <li>
          <Row href="/lab" title="Engineering lab" text="A larger network, request limits and an architecture builder" />
        </li>
      </ul>
    </div>
  );
}

export function ProjectsPanel({ onPick }: { onPick: (id: string | null) => void }) {
  return (
    <div>
      <Title text="Every project opens in a studio on this site, so you can use it before you read about it.">Projects</Title>
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {projects.map((project) => (
          <li key={project.slug} className="py-4" onPointerEnter={(event) => event.pointerType === "mouse" && onPick(project.slug)} onPointerLeave={() => onPick(null)} onFocus={() => onPick(project.slug)} onBlur={() => onPick(null)}>
            <h3 className="font-medium">{project.title}</h3>
            <p className="mt-1 text-sm leading-6 text-muted">{project.tags.slice(0, 5).join(", ")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href={`/projects/${project.slug}/studio`} className="btn btn-solid btn-small">
                <MonitorPlay className="size-4" aria-hidden="true" /> Enter studio<span className="sr-only">: {project.title}</span>
              </Link>
              <Link href={`/projects/${project.slug}`} className="btn btn-line btn-small">
                Case study<span className="sr-only">: {project.title}</span>
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const ICON: Record<MilestoneKind, typeof Award> = { work: BriefcaseBusiness, education: GraduationCap, certification: Award };

export function ExperiencePanel({ picked, onPick }: { picked: string | null; onPick: (id: string) => void }) {
  const at = Math.max(0, milestones.findIndex((item) => item.id === picked));
  const item = milestones[at];
  const step = (by: number) => onPick(milestones[at + by].id);
  return (
    <div>
      <Title text="Seven dated milestones, newest first. The one you choose turns to face you.">Experience</Title>
      <div className="panel mt-5 p-5" aria-live="polite">
        <p className="text-sm text-muted">
          {item.period}
          {item.status ? ` (${item.status.toLowerCase()})` : ""}
        </p>
        <h3 className="title mt-1 text-xl">{item.title}</h3>
        <p className="mt-1 text-accent">{item.place}</p>
        {item.points ? (
          <ul className="mt-3 space-y-1.5 text-sm leading-6 text-muted">
            {item.points.map((point) => (
              <li key={point} className="border-l border-line-strong pl-3">
                {point}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button type="button" className="btn btn-line btn-small" disabled={at === 0} onClick={() => step(-1)}>
          <ChevronLeft className="size-4" aria-hidden="true" /> Newer
        </button>
        <button type="button" className="btn btn-line btn-small" disabled={at === milestones.length - 1} onClick={() => step(1)}>
          Older <ChevronRight className="size-4" aria-hidden="true" />
        </button>
        <Link href="/experience" className="link ml-auto text-sm">
          Printable résumé
        </Link>
      </div>
      <ol className="mt-6 divide-y divide-line border-y border-line">
        {milestones.map((entry, i) => {
          const Icon = ICON[entry.kind];
          return (
            <li key={entry.id}>
              <button type="button" aria-pressed={i === at} onClick={() => onPick(entry.id)} className={`flex w-full items-start gap-3 py-3 text-left text-sm transition-colors hover:text-accent ${i === at ? "text-accent" : ""}`}>
                <Icon className="mt-1 size-4 shrink-0 text-accent" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium leading-6">{entry.title}</span>
                  <span className="block text-muted">
                    {entry.place}, {entry.period}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function ConnectPanel() {
  return (
    <div>
      <Title text="A project, an AI integration, or a role. I answer by email.">Connect</Title>
      <div className="mt-5">
        <ContactLinks />
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/contact" className="btn btn-solid">
          Write a message
        </Link>
        <Link href="/experience" className="btn btn-line">
          Printable résumé
        </Link>
      </div>
    </div>
  );
}
