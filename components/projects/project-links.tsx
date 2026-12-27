import { ExternalLink, Github } from "lucide-react";
import type { Project } from "@/data/projects";

/** Repository and live links. A project without a deployment simply has no live button. */
export function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      {project.demo ? (
        <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn btn-line">
          <ExternalLink className="size-4" aria-hidden="true" /> Live site
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      ) : null}
      <a href={project.repo} target="_blank" rel="noopener noreferrer" className="btn btn-line">
        <Github className="size-4" aria-hidden="true" /> Source
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </>
  );
}

export function TechTags({ project, marked = [] }: { project: Project; marked?: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
      {project.tags.map((tag) => (
        <li key={tag} className={`tag ${marked.includes(tag) ? "!border-accent !text-foreground" : ""}`}>
          {tag}
        </li>
      ))}
    </ul>
  );
}
