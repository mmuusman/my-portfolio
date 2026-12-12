import { ArrowUpRight, Github } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { projects } from "@/data/projects";
import { profile } from "@/data/profile";

export function Projects() {
  return (
    <section id="projects" className="scroll-mt-20 border-t border-border px-5 py-24 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <Reveal>
            <SectionHeading eyebrow="Projects" title="Selected work.">
              Projects from my public GitHub repositories. Each card links to its source code.
            </SectionHeading>
          </Reveal>
          <Reveal>
            <a
              href={`${profile.github}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 py-2 text-sm text-muted transition-colors hover:text-accent"
            >
              All repositories <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Reveal>
        </div>

        <ul className="mt-12 grid gap-5 lg:grid-cols-3">
          {projects.map((project, index) => (
            <Reveal
              as="li"
              key={project.slug}
              delay={(index % 3) * 80}
              className={project.featured ? "lg:col-span-3" : ""}
            >
              <article className="group flex h-full flex-col justify-between rounded-xl border border-border bg-surface p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-surface-2 sm:p-8">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <p className="font-mono text-xs text-accent">{String(index + 1).padStart(2, "0")}</p>
                    {project.featured ? (
                      <span className="rounded-full border border-accent/40 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-accent">Featured</span>
                    ) : null}
                  </div>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{project.title}</h3>
                  <p className={`mt-3 text-pretty leading-7 text-muted ${project.featured ? "max-w-2xl" : ""}`}>{project.description}</p>
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
                    {project.tags.map((tag) => (
                      <li key={tag} className="rounded-md border border-border bg-background px-2.5 py-1 font-mono text-[12px] text-muted">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent/60 hover:text-accent"
                  >
                    <Github className="h-4 w-4" aria-hidden="true" /> Source code
                    <span className="sr-only">for {project.title} (opens in a new tab)</span>
                  </a>
                  {project.demo ? (
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-strong"
                    >
                      Live demo <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      <span className="sr-only">of {project.title} (opens in a new tab)</span>
                    </a>
                  ) : null}
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
