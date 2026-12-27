"use client";

import { FileCode2, Folder, MonitorPlay, Play, RotateCw, X } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { StateBadge } from "@/components/studio/state-badge";
import { isDown, WebFrame, type FrameStatus } from "@/components/studio/web-frame";
import type { Project } from "@/data/projects";
import { studioBySlug } from "@/data/studios";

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
 * request. The studio has the same demo with more room. This site itself is
 * only shown there, in parts, because framing it here would nest it forever.
 */
export function PreviewFrame({ project, preview }: { project: Project; preview: string | null }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [status, setStatus] = useState<FrameStatus>("checking");
  const [run, setRun] = useState(0);
  const [scale, setScale] = useState(0.5);
  const experience = studioBySlug(project.slug)!.experiences[0];
  const { surface } = experience;
  const framed = surface.kind === "site" || surface.kind === "page";
  const runs = framed || surface.kind === "search";
  const studio = `/projects/${project.slug}/studio`;

  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setScale(element.clientWidth / DESKTOP.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [live]);

  const start = () => {
    setStatus("checking");
    setRun((n) => n + 1);
    setLive(true);
  };
  // A message about a problem is read at full size, not shrunk with the page it replaces.
  const shrunk = !isDown(status);

  return (
    <figure className="panel overflow-hidden">
      <div className="flex min-h-12 items-center gap-2 border-b border-line py-1 pl-4 pr-1.5">
        <figcaption className="min-w-0 flex-1 truncate font-mono text-[13px] text-muted">{live ? <StateBadge state={isDown(status) ? "unavailable" : experience.state} className="font-sans" /> : preview ? (project.illustration ? "Illustration, not a capture" : "Interface capture") : "Repository structure"}</figcaption>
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
        ) : runs ? (
          <button type="button" className="btn btn-small hover:bg-surface-2" onClick={start}>
            <Play className="size-3.5 fill-current" aria-hidden="true" /> {framed ? "Run it here" : "Try it here"}
          </button>
        ) : null}
        <Link href={studio} className="btn btn-small text-accent hover:bg-surface-2">
          <MonitorPlay className="size-4" aria-hidden="true" /> <span className={runs ? "max-sm:sr-only" : ""}>Open the studio</span>
        </Link>
      </div>

      {live && !framed ? (
        <div className="p-4 sm:p-6">
          <AlgorithmLab />
        </div>
      ) : (
        <div ref={viewport} className="relative aspect-[8/5] overflow-hidden bg-surface-2">
          {live && framed ? (
            <div className={shrunk ? "absolute left-0 top-0 origin-top-left" : "absolute inset-0 overflow-auto"} style={shrunk ? { ...DESKTOP, transform: `scale(${scale})` } : undefined}>
              <WebFrame
                key={run}
                url={surface.url}
                title={`Live preview of ${project.title}`}
                checkSlug={surface.kind === "site" ? project.slug : undefined}
                status={status}
                onStatus={setStatus}
                onRetry={start}
                instead={
                  <Link href={studio} className="btn btn-solid">
                    Other ways to explore it
                  </Link>
                }
              />
            </div>
          ) : preview ? (
            <Image src={preview} alt={project.illustration ? `Illustration of the ${project.title} notebooks` : `Screenshot of the ${project.title} interface`} fill sizes="(min-width: 1024px) 900px, 92vw" loading="eager" className="object-cover object-top" />
          ) : (
            <div className="absolute inset-0 overflow-auto p-6">
              <RepoTree project={project} />
            </div>
          )}
        </div>
      )}
      {live && status === "slow" ? (
        <p role="status" className="border-t border-line px-4 py-2.5 text-sm text-muted">
          This is slow to answer. It may still load, or you can{" "}
          <Link href={studio} className="link">
            open the studio
          </Link>
          .
        </p>
      ) : null}
    </figure>
  );
}
