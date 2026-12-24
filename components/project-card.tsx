"use client";

import {
  FileCode2,
  Folder,
  Github,
  Globe,
  Loader2,
  Play,
  RotateCw,
  X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AiLabPreview } from "@/components/ai-lab-preview";
import { ProjectCover } from "@/components/project-cover";
import { useScrollControl } from "@/components/providers/smooth-scroll";
import { Reveal } from "@/components/ui/reveal";
import { TechIcon } from "@/components/ui/tech-icon";
import { Tilt } from "@/components/ui/tilt";
import type { Project } from "@/data/projects";

type Props = { project: Project; index: number; preview: string | null };

const DESKTOP_W = 1280;
const DESKTOP_H = 800;

function repoName(url: string) {
  return url.replace("https://github.com/", "");
}

/**
 * Browser-window frame showing the real screenshot by default.
 * Clicking Live replaces the screenshot right inside the same card frame with
 * the interactive live website (or interactive notebook simulator for Python labs),
 * scaled smoothly to a 1280x800 desktop viewport without leaving the page.
 */
function PreviewFrame({
  project,
  preview,
  isLive,
  isLoading,
  reloadKey,
  onStartLive,
  onReload,
  onCloseLive,
  onIframeLoad,
}: {
  project: Project;
  preview: string | null;
  isLive: boolean;
  isLoading: boolean;
  reloadKey: number;
  onStartLive: () => void;
  onReload: () => void;
  onCloseLive: () => void;
  onIframeLoad: () => void;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.42);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const updateScale = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / DESKTOP_W);
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isLive]);

  const { livePreview } = project;

  return (
    <div
      className={`relative isolate overflow-hidden rounded-2xl border bg-[var(--preview-bg)] transition-colors duration-300 [contain:paint] ${
        isLive
          ? "border-teal/50 shadow-[0_0_50px_-18px_rgba(45,212,191,0.55)]"
          : "border-border"
      }`}
    >
      {/* Browser chrome header bar */}
      <div className="flex items-center justify-between gap-2 border-b border-border bg-[var(--preview-bar)] px-3 py-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
          </div>
          <span
            className={`ml-1.5 flex min-w-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] sm:ml-2 ${
              isLive
                ? "border-teal/35 bg-teal/10 text-teal"
                : "border-border bg-[var(--subtle-bg)] text-muted"
            }`}
          >
            {isLive ? (
              <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-teal" aria-hidden="true" />
            ) : (
              <Globe className="h-2.5 w-2.5 shrink-0 opacity-70" aria-hidden="true" />
            )}
            <span className="truncate">{livePreview.label}</span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {isLive ? (
            <>
              <button
                type="button"
                onClick={onReload}
                aria-label={`Reload live preview of ${project.title}`}
                className="grid h-7 w-7 place-items-center rounded-full border border-border bg-[var(--subtle-bg)] text-muted transition-colors hover:border-accent/50 hover:text-accent-strong"
              >
                <RotateCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-accent" : ""}`} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onCloseLive}
                aria-label={`Close live preview of ${project.title}`}
                className="grid h-7 w-7 place-items-center rounded-full border border-border bg-[var(--subtle-bg)] text-muted transition-colors hover:border-rose-400/50 hover:text-rose-500"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onStartLive}
              className="inline-flex h-7 items-center gap-1.5 rounded-full border border-teal/35 bg-teal/10 px-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-teal transition-colors hover:border-teal/70 hover:bg-teal/20"
            >
              <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
              Live
            </button>
          )}
        </div>
      </div>

      {/* Preview viewport */}
      <div
        ref={viewportRef}
        data-lenis-prevent={isLive ? "" : undefined}
        className="relative isolate aspect-[16/10] w-full overflow-hidden bg-[var(--preview-bg)] [clip-path:inset(0)] [contain:paint]"
      >
        {isLive ? (
          livePreview.kind === "iframe" ? (
            <>
              <div
                style={{
                  width: `${DESKTOP_W}px`,
                  height: `${DESKTOP_H}px`,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
                className="absolute left-0 top-0 overflow-hidden bg-white"
              >
                <iframe
                  key={`${project.slug}-${reloadKey}`}
                  src={livePreview.url}
                  title={`Live preview of ${project.title}`}
                  onLoad={onIframeLoad}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0 bg-white"
                />
              </div>
              {isLoading ? (
                <div
                  className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-[var(--preview-bg)]/90 backdrop-blur-sm"
                  role="status"
                  aria-label="Loading live preview"
                >
                  <Loader2 className="h-6 w-6 animate-spin text-accent" aria-hidden="true" />
                  <span className="font-mono text-[11px] text-muted">Loading {livePreview.label}…</span>
                </div>
              ) : null}
            </>
          ) : (
            <AiLabPreview key={`${project.slug}-${reloadKey}`} />
          )
        ) : preview ? (
          <button
            type="button"
            onClick={onStartLive}
            aria-label={`Load live preview of ${project.title}`}
            className="group/img relative block h-full w-full text-left focus-visible:outline-offset-[-3px]"
          >
            <Image
              src={preview}
              alt={`Screenshot of ${project.title}`}
              fill
              sizes="(min-width: 1024px) 520px, 90vw"
              className="object-cover object-top transition-transform duration-500 group-hover/img:scale-[1.02]"
            />
            <span className="pointer-events-none absolute inset-0 flex items-end justify-end bg-[linear-gradient(to_top,rgba(5,7,13,0.68),transparent_45%)] p-3 opacity-90 transition-opacity duration-300 group-hover/img:opacity-100">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/40 bg-[#06101c]/85 px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-teal backdrop-blur-md">
                <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                Click to load live
              </span>
            </span>
          </button>
        ) : (
          <ProjectCover project={project} />
        )}
      </div>
    </div>
  );
}

/** Real top-level structure of the repository, shown in the details dialog. */
function RepoTree({ project }: { project: Project }) {
  return (
    <div className="relative flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-[var(--preview-bg)]">
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" aria-hidden="true" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" aria-hidden="true" />
        <span className="ml-3 truncate font-mono text-[11px] text-muted">{repoName(project.repo)}</span>
      </div>
      <ul className="space-y-1.5 p-4 font-mono text-[12.5px] sm:p-5">
        {project.files.map((file) => (
          <li key={file.name} className="flex items-center gap-2.5 text-muted">
            {file.dir ? (
              <Folder className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
            ) : (
              <FileCode2 className="h-3.5 w-3.5 shrink-0 text-blue" aria-hidden="true" />
            )}
            <span className={`truncate ${file.dir ? "text-foreground" : ""}`}>
              {file.name}
              {file.dir ? "/" : ""}
            </span>
          </li>
        ))}
      </ul>
      <p className="px-4 pb-3 text-right font-mono text-[10px] uppercase tracking-[0.2em] text-muted/70 sm:px-5">
        Repository structure
      </p>
    </div>
  );
}

export function ProjectCard({ project, index, preview }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const frameWrapRef = useRef<HTMLDivElement>(null);
  const loadTimerRef = useRef<number | null>(null);
  const { stop, start } = useScrollControl();
  const flip = index % 2 === 1;

  const [isLive, setIsLive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const clearLoadTimer = () => {
    if (loadTimerRef.current !== null) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearLoadTimer();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => start();
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, [start]);

  const scheduleFallbackClear = () => {
    clearLoadTimer();
    loadTimerRef.current = window.setTimeout(() => setIsLoading(false), 6500);
  };

  const startLive = () => {
    if (project.livePreview.kind === "iframe") {
      setIsLoading(true);
      scheduleFallbackClear();
    } else {
      setIsLoading(false);
    }
    setIsLive(true);
    setReloadKey((k) => k + 1);
    requestAnimationFrame(() => {
      frameWrapRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  const reloadLive = () => {
    if (project.livePreview.kind === "iframe") {
      setIsLoading(true);
      scheduleFallbackClear();
    }
    setReloadKey((k) => k + 1);
  };

  const closeLive = () => {
    clearLoadTimer();
    setIsLoading(false);
    setIsLive(false);
  };

  const handleIframeLoad = () => {
    clearLoadTimer();
    setIsLoading(false);
  };

  const openDetails = () => {
    stop();
    dialogRef.current?.showModal();
  };

  return (
    <Reveal as="article" className="relative">
      <Tilt max={4} disabled={isLive}>
        <div
          className="spotlight glass group relative grid grid-cols-1 gap-8 overflow-hidden rounded-[2rem] p-5 sm:p-8 lg:grid-cols-2 lg:items-center lg:gap-12 lg:p-10"
          onPointerMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
            event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
          }}
        >
          <div ref={frameWrapRef} className={`relative scroll-mt-24 ${flip ? "lg:order-2" : ""}`}>
            <p className="absolute -top-3 left-0 z-10 font-mono text-[11px] text-accent/80 sm:-top-4" aria-hidden="true">
              / {String(index + 1).padStart(2, "0")}
            </p>
            <PreviewFrame
              project={project}
              preview={preview}
              isLive={isLive}
              isLoading={isLoading}
              reloadKey={reloadKey}
              onStartLive={startLive}
              onReload={reloadLive}
              onCloseLive={closeLive}
              onIframeLoad={handleIframeLoad}
            />
          </div>

          <div className={flip ? "lg:order-1" : ""}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-teal/30 bg-teal/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-teal">
                <span className={`h-1.5 w-1.5 rounded-full bg-teal ${isLive ? "animate-pulse" : ""}`} aria-hidden="true" />
                {isLive ? "Live preview active" : project.livePreview.kind === "ai-lab" ? "Interactive live lab" : "Live preview"}
              </span>
            </div>
            <h3 className="mt-4 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              {project.title}
            </h3>
            <p className="mt-4 text-pretty leading-7 text-muted">{project.description}</p>

            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
              {project.tags.map((tag) => (
                <li
                  key={tag}
                  className="flex items-center gap-2 rounded-full border border-border bg-[var(--subtle-bg)] py-1.5 pl-3 pr-3.5 text-xs text-foreground"
                >
                  <TechIcon name={tag} className="h-3.5 w-3.5 text-accent" />
                  {tag}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              {isLive ? (
                <>
                  <button type="button" onClick={reloadLive} className="btn-primary !min-h-11 !px-4 !text-[13px]">
                    <RotateCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} aria-hidden="true" />
                    Reload live
                  </button>
                  <button type="button" onClick={closeLive} className="btn-ghost !min-h-11 !px-4 !text-[13px]">
                    <X className="h-4 w-4" aria-hidden="true" /> Show image
                  </button>
                </>
              ) : (
                <button type="button" onClick={startLive} className="btn-primary !min-h-11 !px-5 !text-[13.5px]">
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  Live preview
                </button>
              )}
              <a href={project.repo} target="_blank" rel="noopener noreferrer" className="btn-ghost !min-h-11 !px-4 !text-[13px]">
                <Github className="h-4 w-4" aria-hidden="true" /> Source code
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <button type="button" onClick={openDetails} className="btn-ghost !min-h-11 !px-4 !text-[13px]" aria-haspopup="dialog">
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
        className="m-auto max-h-[88dvh] w-[min(92vw,44rem)] overflow-y-auto rounded-3xl border border-border bg-[var(--dialog-bg)] p-0 text-foreground shadow-[var(--shadow-strong)]"
      >
        <div className="relative p-6 sm:p-9">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close details"
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-border text-muted transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <p className="eyebrow">Project details</p>
          <h3 id={`dlg-${project.slug}`} className="mt-3 pr-10 text-2xl font-semibold tracking-tight sm:text-3xl">
            {project.title}
          </h3>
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
            <button
              type="button"
              onClick={() => {
                dialogRef.current?.close();
                startLive();
              }}
              className="btn-primary"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Live preview
            </button>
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
