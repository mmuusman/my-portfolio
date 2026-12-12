"use client";

import { ArrowUpRight, FileCode2, Folder, Github, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { useScrollControl } from "@/components/providers/smooth-scroll";
import { ProjectCover } from "@/components/project-cover";
import { Reveal } from "@/components/ui/reveal";
import { Tilt } from "@/components/ui/tilt";
import type { Project } from "@/data/projects";
import { TechIcon } from "@/components/ui/tech-icon";

type Props = { project: Project; index: number; preview: string | null };

function repoName(url: string) {
  return url.replace("https://github.com/", "");
}

/** Real screenshot (framed as a browser window) when one exists; otherwise a clearly labelled cover illustration. */
function Preview({ project, preview }: { project: Project; preview: string | null }) {
  if (preview) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-border bg-[#060a14]">
        <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" aria-hidden="true" />
          <span className="ml-3 rounded-full border border-border px-3 py-0.5 font-mono text-[10px] text-muted">Screenshot</span>
        </div>
        <div className="relative aspect-[16/10] w-full">
          <Image src={preview} alt={`Screenshot of ${project.title}`} fill sizes="(min-width: 1024px) 520px, 90vw" className="object-cover object-top" />
        </div>
      </div>
    );
  }
  return <ProjectCover project={project} />;
}

/** Real top-level structure of the repository, shown in the details dialog. */
function RepoTree({ project }: { project: Project }) {
  return (
    <div className="relative flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-[#060a14]">
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" aria-hidden="true" />
        <span className="ml-3 truncate font-mono text-[11px] text-muted">{repoName(project.repo)}</span>
      </div>
      <ul className="space-y-1.5 p-4 font-mono text-[12.5px] sm:p-5">
        {project.files.map((file) => (
          <li key={file.name} className="flex items-center gap-2.5 text-muted">
            {file.dir ? <Folder className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" /> : <FileCode2 className="h-3.5 w-3.5 shrink-0 text-blue" aria-hidden="true" />}
            <span className={`truncate ${file.dir ? "text-foreground" : ""}`}>{file.name}{file.dir ? "/" : ""}</span>
          </li>
        ))}
      </ul>
      <p className="px-4 pb-3 text-right font-mono text-[10px] uppercase tracking-[0.2em] text-muted/70 sm:px-5">Repository structure</p>
    </div>
  );
}

export function ProjectCard({ project, index, preview }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { stop, start } = useScrollControl();
  const flip = index % 2 === 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => start();
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, [start]);

  const open = () => {
    stop();
    dialogRef.current?.showModal();
  };

  return (
    <Reveal as="article" className="relative">
      <Tilt max={4}>
        <div className="spotlight glass group relative grid grid-cols-1 gap-8 overflow-hidden rounded-[2rem] p-5 sm:p-8 lg:grid-cols-2 lg:items-center lg:gap-12 lg:p-10"
          onPointerMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
            event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
          }}
        >
          <div className={`relative ${flip ? "lg:order-2" : ""}`}>
            <p className="absolute -top-3 left-0 z-10 font-mono text-[11px] text-accent/80 sm:-top-4" aria-hidden="true">/ {String(index + 1).padStart(2, "0")}</p>
            <div>
              <Preview project={project} preview={preview} />
            </div>
          </div>

          <div className={flip ? "lg:order-1" : ""}>
            <div className="flex flex-wrap items-center gap-2">
              {project.demo ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-teal/30 bg-teal/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-teal">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal" aria-hidden="true" /> Live demo
                </span>
              ) : (
                <span className="rounded-full border border-border px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted">Open source</span>
              )}
            </div>
            <h3 className="mt-4 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{project.title}</h3>
            <p className="mt-4 text-pretty leading-7 text-muted">{project.description}</p>

            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
              {project.tags.map((tag) => (
                <li key={tag} className="flex items-center gap-2 rounded-full border border-border bg-white/[0.03] py-1.5 pl-3 pr-3.5 text-xs text-foreground">
                  <TechIcon name={tag} className="h-3.5 w-3.5 text-accent" />
                  {tag}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {project.demo ? (
                <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  Live demo <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ) : null}
              <a href={project.repo} target="_blank" rel="noopener noreferrer" className={project.demo ? "btn-ghost" : "btn-primary"}>
                <Github className="h-4 w-4" aria-hidden="true" /> Source code
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <button type="button" onClick={open} className="btn-ghost" aria-haspopup="dialog">
                Details
              </button>
            </div>
          </div>
        </div>
      </Tilt>

      <dialog
        ref={dialogRef}
        aria-labelledby={`dlg-${project.slug}`}
        data-lenis-prevent
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="m-auto max-h-[88dvh] w-[min(92vw,44rem)] overflow-y-auto rounded-3xl border border-border bg-[#080d18] p-0 text-foreground shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] backdrop:bg-black/70"
      >
        <div className="relative p-6 sm:p-9">
          <button type="button" onClick={() => dialogRef.current?.close()} aria-label="Close details" className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-border text-muted transition-colors hover:text-foreground">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <p className="eyebrow">Project details</p>
          <h3 id={`dlg-${project.slug}`} className="mt-3 pr-10 text-2xl font-semibold tracking-tight sm:text-3xl">{project.title}</h3>
          <p className="mt-4 leading-7 text-muted">{project.description}</p>

          <h4 className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-accent">Highlights</h4>
          <ul className="mt-3 space-y-2.5">
            {project.highlights.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-6">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>

          <h4 className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-accent">Repository</h4>
          <div className="mt-3">
            <RepoTree project={project} />
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {project.demo ? (
              <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn-primary">
                Live demo <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : null}
            <a href={project.repo} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <Github className="h-4 w-4" aria-hidden="true" /> View on GitHub
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
      </dialog>
    </Reveal>
  );
}
