"use client";

import { ArrowRight, Compass, ExternalLink, Github, Maximize2, Minimize2, RotateCw, Sparkles } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AskPanel } from "@/components/ai/ask-panel";
import { RepoTree } from "@/components/projects/preview-frame";
import { TechTags } from "@/components/projects/project-links";
import { DeviceFrame, devices, fit, type DeviceId } from "@/components/studio/device-frame";
import { StateBadge } from "@/components/studio/state-badge";
import { useExpanded } from "@/components/studio/use-expanded";
import { isDown, WebFrame, type FrameStatus } from "@/components/studio/web-frame";
import { Tabs, tabPanel } from "@/components/ui/tabs";
import { systemById } from "@/data/architectures";
import { projectBySlug } from "@/data/projects";
import { experienceOf, stateNotes, studioBySlug, type Experience, type Surface } from "@/data/studios";
import type { Previews } from "@/lib/previews";
import { askAssistant } from "@/lib/ui-store";
import { setHash, useHash } from "@/lib/use-hash";

const loading = () => (
  <p data-loading className="grid h-80 place-items-center text-muted">
    Loading the demo…
  </p>
);
const StoreDemo = dynamic(() => import("@/components/studio/store-demo").then((module) => module.StoreDemo), { ssr: false, loading });
const Showcase = dynamic(() => import("@/components/studio/showcase").then((module) => module.Showcase), { ssr: false, loading });
const SearchStudio = dynamic(() => import("@/components/studio/search-studio").then((module) => module.SearchStudio), { ssr: false, loading });
const AgentsStudio = dynamic(() => import("@/components/studio/agents-studio").then((module) => module.AgentsStudio), { ssr: false, loading });

/** These grow with their content and scroll with the page. The others have a viewport of their own. */
const FLOWS: Surface["kind"][] = ["showcase", "search", "agents"];

const PANELS = [
  { id: "guide", name: "Guide" },
  { id: "project", name: "Project" },
  { id: "architecture", name: "Architecture" },
  { id: "ask", name: "Ask the AI" },
] as const;
type PanelId = (typeof PANELS)[number]["id"];

const host = (url: string) => new URL(url).host;

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="title text-lg">{title}</h3>
      <ul className="mt-3 space-y-2.5 leading-7 text-muted">
        {items.map((item) => (
          <li key={item} className="border-l-2 border-line-strong pl-4">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Guide({ experience }: { experience: Experience }) {
  return (
    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <h3 className="title text-lg">Try this</h3>
        <ol className="mt-3 divide-y divide-line border-y border-line">
          {experience.tryThis.map((item, i) => (
            <li key={item} className="grid grid-cols-[2rem_1fr] py-3 leading-7">
              <span className="font-mono text-sm leading-7 text-accent" aria-hidden="true">
                {i + 1}
              </span>
              {item}
            </li>
          ))}
        </ol>
        <h3 className="title mt-8 text-lg">How it runs</h3>
        <p className="mt-3 leading-7 text-muted">{experience.runs}</p>
      </div>
      <div className="space-y-8">
        <List title="What is real" items={experience.real} />
        <List title="What is simulated" items={experience.simulated} />
      </div>
    </div>
  );
}

function Architecture({ slug }: { slug: string }) {
  const project = projectBySlug(slug)!;
  const system = project.caseStudy.system ? systemById(project.caseStudy.system) : undefined;
  if (!system) {
    return (
      <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="leading-7 text-muted">This project is a set of files with no server, so there is no request path to draw. These are the choices its code shows.</p>
          <dl className="mt-5 divide-y divide-line border-y border-line">
            {project.caseStudy.decisions.map((item) => (
              <div key={item.title} className="py-4">
                <dt className="font-medium">{item.title}</dt>
                <dd className="mt-1 leading-7 text-muted">{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="panel self-start p-5">
          <h3 className="font-medium">In the repository</h3>
          <div className="mt-4">
            <RepoTree project={project} />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div>
      <p className="max-w-3xl leading-7 text-muted">{system.summary}</p>
      <div className="mt-6 grid gap-x-14 gap-y-8 lg:grid-cols-2">
        <div>
          <h3 className="title text-lg">The parts</h3>
          <dl className="mt-3 divide-y divide-line border-y border-line">
            {system.nodes.map((node) => (
              <div key={node.id} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[9rem_1fr]">
                <dt className="font-medium">
                  {node.label}
                  <span className="block font-mono text-[13px] font-normal text-accent">{node.tech}</span>
                </dt>
                <dd className="text-[15px] leading-6 text-muted">{node.role}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h3 className="title text-lg">One request</h3>
          <ol className="mt-3 divide-y divide-line border-y border-line">
            {system.steps.map((step, i) => (
              <li key={step.title} className="grid grid-cols-[2rem_1fr] py-3">
                <span className="font-mono text-sm leading-6 text-accent" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <span className="block font-medium">{step.title}</span>
                  <span className="block text-[15px] leading-6 text-muted">{step.detail}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <Link href={`/projects/${slug}#system-title`} className="btn btn-line mt-6">
        Walk through it in 3D <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

/** Where a visitor uses a project without leaving the site. */
export function Studio({ slug, previews }: { slug: string; previews: Previews }) {
  const studio = studioBySlug(slug)!;
  const project = projectBySlug(slug)!;
  const experience = experienceOf(studio, useHash());
  const { surface } = experience;
  const flow = FLOWS.includes(surface.kind);

  const root = useRef<HTMLDivElement>(null);
  const bay = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [room, setRoom] = useState({ width: 0, height: 700 });
  const [picked, setPicked] = useState<DeviceId | null>(null);
  const [run, setRun] = useState(0);
  const [status, setStatus] = useState<FrameStatus>("checking");
  const [panel, setPanel] = useState<PanelId>("guide");
  const { expanded, toggle } = useExpanded(root);

  useEffect(() => {
    const element = bay.current!;
    const measure = () => setRoom({ width: element.clientWidth, height: expanded ? element.parentElement!.clientHeight - 90 : window.innerHeight - 210 });
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [expanded]);

  // A phone starts with the phone layout. Everything else starts with the widest one.
  const device = devices.find((item) => item.id === (picked ?? (room.width > 0 && room.width < 640 ? "mobile" : "desktop")))!;
  const size = fit(device, room, flow);
  const framed = surface.kind === "site" || surface.kind === "page";
  const down = framed && isDown(status);
  const guided = studio.experiences.find((item) => item.state === "guided");
  const context = { kind: "studio", slug, view: experience.id } as const;

  const restart = () => {
    setStatus("checking");
    setRun(run + 1);
  };
  const open = (id: string) => {
    setStatus("checking");
    setHash(id === studio.experiences[0].id ? "" : id);
  };
  const jump = (hash: string) => {
    if (surface.kind !== "page") return;
    // The frame has its own origin, so it can be pointed at a section but not read.
    frame.current?.contentWindow?.location.replace(`${new URL(surface.url, window.location.origin).href}#${hash}`);
  };

  const note: Record<FrameStatus, string> = {
    checking: "Checking that it can run here…",
    loading: "Loading…",
    slow: "This is slow to answer. It may still load.",
    running: surface.kind === "site" ? `Loaded from ${host(surface.url)}. Its framing rules were checked first.` : "Running from files on this site.",
    unsure: "Loaded, but its framing rules could not be checked. If the frame is blank, use another way in.",
    blocked: "This site does not allow itself to be framed.",
    unreachable: "This cannot be reached right now.",
  };

  const guidedLink = (name: string): ReactNode =>
    guided && guided.id !== experience.id ? (
      <button type="button" className="btn btn-solid" onClick={() => open(guided.id)}>
        <Compass className="size-4" aria-hidden="true" /> {name}
      </button>
    ) : null;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <h1 className="display text-[clamp(2.2rem,5vw,3.6rem)] leading-none">{studio.title}</h1>
        <StateBadge state={down ? "unavailable" : experience.state} />
      </div>
      <p className="mt-4 max-w-4xl leading-7 sm:text-lg">{experience.about}</p>

      <div ref={root} className={expanded ? "immersive fixed inset-0 z-50 flex flex-col bg-background" : "relative mt-6"} data-studio={experience.id}>
        <div className={`relative z-10 flex flex-wrap items-center gap-2 ${expanded ? "border-b border-line bg-(--veil) px-3 py-2 backdrop-blur-md sm:px-5" : "pb-4"}`}>
          <h2 className={studio.experiences.length > 1 ? "sr-only" : "title mr-2 text-lg"}>{experience.name}</h2>
          {studio.experiences.length > 1 ? <Tabs label="Ways to explore it" name="experience" value={experience.id} onChange={open} items={studio.experiences.map(({ id, name }) => ({ id, name }))} /> : null}
          {surface.kind === "page" ? (
            <div role="group" aria-label="Sections of the page" className="flex gap-2">
              {surface.sections.map((section) => (
                <button key={section.hash} type="button" className="choice" disabled={status !== "running"} onClick={() => jump(section.hash)}>
                  {section.name}
                </button>
              ))}
            </div>
          ) : null}
          <div className="ml-auto flex flex-wrap gap-2">
            <div role="group" aria-label="Device" className="flex gap-1 rounded-[11px] border border-line p-0.5">
              {devices.map((item) => (
                <button key={item.id} type="button" className="choice size-10 justify-center border-transparent! p-0! aria-pressed:border-accent!" aria-label={item.name} title={`${item.name}, ${item.width} pixels wide`} aria-pressed={item.id === device.id} onClick={() => setPicked(item.id)}>
                  <item.icon className="size-[1.15rem]" aria-hidden="true" />
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-line btn-small max-sm:w-10 max-sm:p-0" onClick={restart}>
              <RotateCw className="size-4" aria-hidden="true" />
              <span className="max-sm:sr-only">
                {framed ? "Reload" : "Reset"}
                <span className="sr-only"> the demo</span>
              </span>
            </button>
            <button type="button" id="studio-ask" className="btn btn-line btn-small max-sm:w-10 max-sm:p-0" onClick={() => askAssistant(undefined, context)}>
              <Sparkles className="size-4 text-accent" aria-hidden="true" />
              <span className="max-sm:sr-only">Ask about it</span>
            </button>
            <button type="button" className={`btn btn-small ${expanded ? "btn-solid" : "btn-line max-sm:w-10 max-sm:p-0"}`} aria-pressed={expanded} onClick={toggle}>
              {expanded ? <Minimize2 className="size-4" aria-hidden="true" /> : <Maximize2 className="size-4" aria-hidden="true" />}
              {expanded ? "Exit full screen" : <span className="max-sm:sr-only">Full screen</span>}
            </button>
          </div>
        </div>

        <div className={expanded ? "relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5" : ""} data-lenis-prevent={expanded || undefined}>
          <noscript>
            <p className="mb-4 text-muted">The demo needs JavaScript. The guide below does not.</p>
          </noscript>
          {/* The size of the window is not known on the server, so the frame waits for it with its space reserved. */}
          <div ref={bay} {...(studio.experiences.length > 1 ? tabPanel("experience", experience.id) : {})} className={`relative ${room.width > 0 ? "" : "invisible min-h-svh"}`}>
            <DeviceFrame key={surface.kind} device={device} room={room} flow={flow}>
              {framed ? (
                <WebFrame
                  key={`${experience.id}-${run}`}
                  url={surface.url}
                  title={`${experience.name} of ${project.title}`}
                  checkSlug={surface.kind === "site" ? slug : undefined}
                  status={status}
                  onStatus={setStatus}
                  onRetry={restart}
                  frame={frame}
                  instead={guidedLink("Open the guided storefront")}
                />
              ) : null}
              {surface.kind === "store" ? <StoreDemo key={run} /> : null}
              {surface.kind === "showcase" ? <Showcase key={run} previews={previews} /> : null}
              {surface.kind === "search" ? <SearchStudio key={run} /> : null}
              {surface.kind === "agents" ? <AgentsStudio key={run} /> : null}
            </DeviceFrame>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted">
            <p role="status">{framed ? note[status] : stateNotes[experience.state]}</p>
            <p className="tabular-nums">
              {device.name}: {size.width}
              {size.height ? ` × ${size.height}` : ""} pixels{size.scale < 0.995 ? `, shown at ${Math.round(size.scale * 100)}%` : ""}
            </p>
            {surface.kind === "site" && !down ? (
              <p>
                Blank or broken?{" "}
                {guided ? (
                  <button type="button" className="link" onClick={() => open(guided.id)}>
                    Use the guided storefront
                  </button>
                ) : null}{" "}
                or{" "}
                <a href={surface.url} target="_blank" rel="noopener noreferrer" className="link">
                  open it in a new tab
                </a>
                .
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <section aria-labelledby="studio-notes" className="mt-14">
        <h2 id="studio-notes" className="sr-only">
          About this studio
        </h2>
        <Tabs label="About this studio" name="studio" value={panel} onChange={setPanel} items={[...PANELS]} />
        <div {...tabPanel("studio", panel)} className="mt-8 min-h-72">
          {panel === "guide" ? <Guide experience={experience} /> : null}
          {panel === "project" ? (
            <div className="max-w-3xl">
              <h3 className="title text-2xl">{project.title}</h3>
              <p className="mt-3 text-lg leading-8 text-muted">{project.description}</p>
              <div className="mt-5">
                <TechTags project={project} />
              </div>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {project.highlights.map((item) => (
                  <li key={item} className="py-3 leading-7">
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href={`/projects/${slug}`} className="btn btn-solid">
                  Read the case study <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <a href={project.repo} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                  <Github className="size-4" aria-hidden="true" /> Source <ExternalLink className="size-3.5 text-muted" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </div>
          ) : null}
          {panel === "architecture" ? <Architecture slug={slug} /> : null}
          {panel === "ask" ? <AskPanel key={experience.id} context={context} title={`Ask about ${studio.title.replace(" studio", "")}`} intro="An AI assistant answers from this project's records and knows which demo is open. It cannot press anything in the demo." suggestions={studio.ask} /> : null}
        </div>
      </section>
    </div>
  );
}
