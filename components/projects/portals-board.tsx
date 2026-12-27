"use client";

import { ArrowRight, ChevronLeft, ChevronRight, PanelTopOpen } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { ProjectLinks, TechTags } from "@/components/projects/project-links";
import { enterStudio, studioEntry, StudioLink } from "@/components/projects/studio-link";
import { anchor, Stage } from "@/components/world/stage";
import { projects } from "@/data/projects";
import type { Previews } from "@/lib/previews";

/** Four gates, one per project. The open one shows its real interface. */
export function PortalsBoard({ previews, layer = "page", stageClass = "h-[25rem] @xl:h-[32rem] @4xl:h-[38rem]" }: { previews: Previews; layer?: "page" | "overlay"; stageClass?: string }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { entering } = studioEntry.useStore();
  const project = projects[active];
  const preview = previews[project.slug];
  const move = (by: number) => setActive((index) => (index + by + projects.length) % projects.length);

  const stage = (
      <div className="relative">
        <Stage
          scene="portals"
          layer={layer}
          formation="vortex"
          state={{ items: projects.map((item) => ({ slug: item.slug, image: previews[item.slug] })), active, entering: entering === project.slug }}
          className={stageClass}
          still={
            preview ? (
              <div className="absolute inset-x-[8%] top-[4%] bottom-[20%] mx-auto max-w-3xl overflow-hidden rounded-xl border border-line-strong">
                <Image src={preview} alt="" fill sizes="(min-width: 1024px) 760px, 90vw" className="object-cover object-top" />
              </div>
            ) : null
          }
        >
          {projects.map((item, i) => (
            <button key={item.slug} type="button" {...anchor(`p:${item.slug}`, 14 + (i * 72) / (projects.length - 1), 92)} aria-pressed={i === active} className={`node-label ${i === active ? "" : "@max-xl:hidden!"} ${projects.length > 3 && Math.abs(i - active) === projects.length / 2 ? "invisible" : ""}`} onClick={() => (i === active ? enterStudio(item.slug, router.push) : setActive(i))}>
              {item.short}
              {i === active ? <span className="sr-only">, enter its studio</span> : null}
            </button>
          ))}
        </Stage>
        <button type="button" className="btn btn-line btn-icon absolute left-1 top-[42%] @xl:left-4" onClick={() => move(-1)} aria-label="Previous project">
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <button type="button" className="btn btn-line btn-icon absolute right-1 top-[42%] @xl:right-4" onClick={() => move(1)} aria-label="Next project">
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>
  );

  if (layer === "overlay") {
    return (
      <div className="@container">
        {stage}
        <div className="mx-auto max-w-xl px-5 text-center" aria-live="polite">
          <h3 className="title text-2xl">{project.title}</h3>
          <p className="mt-1 text-sm text-muted">{project.tags.join(", ")}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <StudioLink slug={project.slug} className="btn btn-solid" />
            <Link href={`/projects/${project.slug}`} className="btn btn-line">
              Read the case study
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="@container">
      {stage}
      <div className="mt-6 grid gap-x-14 gap-y-10 @4xl:grid-cols-[1.25fr_1fr]">
        <div aria-live="polite">
          <p className="text-sm text-muted">
            {project.kind}
            {project.featured ? ", featured" : ""}
          </p>
          <h3 className="title mt-1 text-3xl">{project.title}</h3>
          <p className="prose-body mt-3">{project.description}</p>
          <div className="mt-5">
            <TechTags project={project} />
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <StudioLink slug={project.slug} className="btn btn-solid" />
            <button type="button" className="btn btn-line" onClick={() => setOpen(true)}>
              <PanelTopOpen className="size-4" aria-hidden="true" /> Open project
            </button>
            <ProjectLinks project={project} />
          </div>
        </div>
        <nav aria-label="All projects">
          <ul className="divide-y divide-line border-y border-line">
            {projects.map((item) => (
              <li key={item.slug}>
                <Link href={`/projects/${item.slug}`} className="group flex items-center gap-4 py-3.5 transition-colors hover:text-accent">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{item.title}</span>
                    <span className="block text-sm text-muted">{item.tags.slice(0, 4).join(", ")}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/projects" className="link mt-5 inline-block">
            Search, filter and compare projects
          </Link>
        </nav>
      </div>
      <ProjectDialog project={open ? project : null} preview={preview} onClose={() => setOpen(false)} />
    </div>
  );
}
