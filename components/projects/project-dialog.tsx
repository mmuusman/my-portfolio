"use client";

import { ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { CaseStudy } from "@/components/projects/case-study";
import { PreviewFrame } from "@/components/projects/preview-frame";
import { ProjectLinks, TechTags } from "@/components/projects/project-links";
import { StudioLink } from "@/components/projects/studio-link";
import { Dialog } from "@/components/ui/dialog";
import type { Project } from "@/data/projects";
import { askAssistant } from "@/lib/ui-store";

/** A project's details without leaving the page. */
export function ProjectDialog({ project, preview, onClose }: { project: Project | null; preview: string | null; onClose: () => void }) {
  return (
    <Dialog open={project !== null} onClose={onClose} label={project ? `${project.title} details` : "Project details"} title={project?.title} className="w-[min(64rem,calc(100vw-1.5rem))]">
      {project ? (
        <div className="space-y-8">
          <PreviewFrame project={project} preview={preview} />
          <p className="prose-body !text-foreground text-lg">{project.description}</p>
          <TechTags project={project} />
          <div className="flex flex-wrap gap-2">
            <StudioLink slug={project.slug} className="btn btn-solid" />
            <Link href={`/projects/${project.slug}`} className="btn btn-line" onClick={onClose}>
              Full case study <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <ProjectLinks project={project} />
            <button
              type="button"
              className="btn btn-line"
              onClick={() => {
                onClose();
                askAssistant(undefined, { kind: "project", slug: project.slug });
              }}
            >
              <MessageCircle className="size-4" aria-hidden="true" /> Ask about it
            </button>
          </div>
          <CaseStudy project={project} level="h3" />
        </div>
      ) : null}
    </Dialog>
  );
}
