"use client";

import { ExternalLink, FileCode2, Folder, Loader2, Play, RotateCw, X } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/data/projects";

const AlgorithmLab = dynamic(() => import("@/components/lab/algorithm-lab").then((module) => module.AlgorithmLab), {
  loading: () => <p className="p-6 text-muted">Loading the lab…</p>,
});

const DESKTOP = { width: 1280, height: 800 };

/** Real top-level entries of the repository. */
export function RepoTree({ project }: { project: Project }) {
  return (
    <ul className="space-y-2 font-mono text-[13px]">
      {project.files.map((file) => (
        <li key={file.name} className="flex items-start gap-2.5 text-muted">
          {file.dir ? <Folder className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" /> : <FileCode2 className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />}
          <span className={`min-w-0 [overflow-wrap:anywhere] ${file.dir ? "text-foreground" : ""}`}>
            {file.name}
            {file.dir ? "/" : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Shows the project's real capture, and swaps it for the running project on
 * request. Nothing is loaded from another site until the visitor asks for it.
 */
export function PreviewFrame({ project, preview }: { project: Project; preview: string | null }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "slow">("loading");
  const [run, setRun] = useState(0);
  const [scale, setScale] = useState(0.5);
  const { livePreview } = project;
  const framed = livePreview.kind === "iframe";

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setScale(element.clientWidth / DESKTOP.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [live]);

  // An iframe cannot report that a site refused to load, so say something after a while.
  useEffect(() => {
    if (!live || !framed || status !== "loading") return;
    const timer = window.setTimeout(() => setStatus("slow"), 9000);
    return () => window.clearTimeout(timer);
  }, [live, framed, status, run]);

  const start = () => {
    setStatus("loading");
    setRun((n) => n + 1);
    setLive(true);
  };
  // The static demo under /previews runs with no access to this site. Real sites keep their own origin so they work normally.
  const isolated = framed && livePreview.url.startsWith("/previews/");

  return (
    <figure className="panel overflow-hidden">
      <div className="flex min-h-12 items-center gap-2 border-b border-line py-1 pl-4 pr-1.5">
        <figcaption className="min-w-0 flex-1 truncate font-mono text-[13px] text-muted">{live ? livePreview.label : preview ? (project.illustration ? "Illustration, not a capture" : "Interface capture") : "Repository structure"}</figcaption>
        {live ? (
          <>
            {framed ? (
              <button type="button" className="btn btn-small btn-icon hover:bg-surface-2" onClick={start} aria-label="Reload the live preview">
                <RotateCw className="size-4" aria-hidden="true" />
              </button>
            ) : null}
            <button type="button" className="btn btn-small btn-icon hover:bg-surface-2" onClick={() => setLive(false)} aria-label="Close the live preview">
              <X className="size-4" aria-hidden="true" />
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-small text-accent hover:bg-surface-2" onClick={start}>
            <Play className="size-3.5 fill-current" aria-hidden="true" /> {framed ? "Run it here" : "Try it here"}
          </button>
        )}
        {framed ? (
          <a href={livePreview.url} target="_blank" rel="noopener noreferrer" className="btn btn-small btn-icon hover:bg-surface-2" aria-label={`Open ${livePreview.label} in a new tab`}>
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        ) : null}
      </div>

      {live && !framed ? (
        <div className="p-4 sm:p-6">
          <AlgorithmLab />
        </div>
      ) : (
        <div ref={viewport} className="relative aspect-[8/5] overflow-hidden bg-surface-2">
          {live && framed ? (
            <>
              <iframe
                key={run}
                src={livePreview.url}
                title={`Live preview of ${project.title}`}
                onLoad={() => setStatus("ready")}
                sandbox={isolated ? "allow-scripts allow-forms allow-popups allow-modals" : "allow-scripts allow-same-origin allow-forms allow-popups"}
                referrerPolicy="no-referrer"
                className="absolute left-0 top-0 origin-top-left border-0 bg-white"
                style={{ width: DESKTOP.width, height: DESKTOP.height, transform: `scale(${scale})` }}
                data-lenis-prevent
              />
              {status !== "ready" ? (
                <div role="status" className="absolute inset-0 grid place-content-center justify-items-center gap-3 bg-surface p-6 text-center text-muted">
                  <Loader2 className="size-6 animate-spin text-accent" aria-hidden="true" />
                  {status === "loading" ? `Loading ${livePreview.label}…` : "This is taking longer than usual. You can open it in a new tab instead."}
                </div>
              ) : null}
            </>
          ) : preview ? (
            <Image src={preview} alt={project.illustration ? `Illustration of the ${project.title} notebooks` : `Screenshot of the ${project.title} interface`} fill sizes="(min-width: 1024px) 900px, 92vw" loading="eager" className="object-cover object-top" />
          ) : (
            <div className="absolute inset-0 overflow-auto p-6">
              <RepoTree project={project} />
            </div>
          )}
        </div>
      )}
    </figure>
  );
}
