"use client";

import { ArrowRight, Check, Scale, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { TechTags } from "@/components/projects/project-links";
import { StudioLink } from "@/components/projects/studio-link";
import { allTags, projects, techAreas, type Project } from "@/data/projects";
import { skillUniverse } from "@/data/skills";
import type { Previews } from "@/lib/previews";

const KINDS = [...new Set(projects.map((project) => project.kind))];
const MAX_COMPARE = 3;
const plain = (name: string) => name.toLowerCase().replace(/\.js$/, "");

/** A project matches a technology by its tags, or by the skills data for broader skills such as "REST APIs". */
function uses(project: Project, tech: string) {
  if (project.tags.some((tag) => plain(tag) === plain(tech))) return true;
  return skillUniverse.some((group) => group.skills.some((skill) => skill.name === tech && skill.projects?.includes(project.slug)));
}

function Compare({ chosen }: { chosen: Project[] }) {
  const shared = (tag: string) => chosen.every((project) => project.tags.includes(tag));
  const rows: { name: string; cell: (project: Project) => React.ReactNode }[] = [
    { name: "Kind", cell: (project) => project.kind },
    ...techAreas
      .filter((area) => chosen.some((project) => project.tags.some((tag) => area.tags.includes(tag))))
      .map((area) => ({
        name: area.name,
        cell: (project: Project) => {
          const tags = project.tags.filter((tag) => area.tags.includes(tag));
          return tags.length ? tags.map((tag, i) => <span key={tag} className={shared(tag) ? "font-medium text-accent" : ""}>{tag}{i < tags.length - 1 ? ", " : ""}</span>) : <span className="text-muted">None</span>;
        },
      })),
    { name: "Architecture", cell: (project) => (project.caseStudy.system ? "Documented" : <span className="text-muted">Not documented</span>) },
    { name: "Live site", cell: (project) => (project.demo ? <a className="link" href={project.demo} target="_blank" rel="noopener noreferrer">Open<span className="sr-only"> {project.title} (new tab)</span></a> : <span className="text-muted">None</span>) },
    { name: "Limits", cell: (project) => project.caseStudy.limits[0] },
  ];
  return (
    <div className="panel mt-4 overflow-x-auto" tabIndex={0} role="group" aria-label="Comparison table">
      <table className="w-full min-w-[40rem] text-left text-[15px]">
        <caption className="sr-only">Comparison of {chosen.map((project) => project.title).join(", ")}</caption>
        <thead>
          <tr className="border-b border-line-strong">
            <td className="w-36 p-4" />
            {chosen.map((project) => (
              <th key={project.slug} scope="col" className="p-4 align-top">
                <Link href={`/projects/${project.slug}`} className="title hover:text-accent">
                  {project.title}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="border-b border-line last:border-0">
              <th scope="row" className="p-4 align-top font-normal text-muted">
                {row.name}
              </th>
              {chosen.map((project) => (
                <td key={project.slug} className="p-4 align-top leading-6">
                  {row.cell(project)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {chosen.some((project) => project.tags.some(shared)) ? <p className="border-t border-line px-4 py-3 text-sm text-muted">Highlighted technologies are used by every project shown.</p> : null}
    </div>
  );
}

/** Search, filter and compare. The technology filter is kept in the address, so a view can be shared. */
export function ProjectExplorer({ previews }: { previews: Previews }) {
  const params = useSearchParams();
  const tech = params.get("tech") ?? "";
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [compared, setCompared] = useState<string[]>([]);

  const setTech = (value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set("tech", value);
    else next.delete("tech");
    window.history.replaceState(null, "", next.size ? `?${next}` : window.location.pathname);
  };

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = projects.filter((project) => {
    const text = [project.title, project.kind, project.description, ...project.tags, ...project.highlights].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term)) && (!kind || project.kind === kind) && (!tech || uses(project, tech));
  });
  const options = tech && !allTags.some((tag) => plain(tag) === plain(tech)) ? [tech, ...allTags] : allTags;
  const chosen = projects.filter((project) => compared.includes(project.slug));
  const filtered = Boolean(query || kind || tech);

  return (
    <div>
      <div className="grid gap-3 md:grid-cols-[1fr_12rem_15rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search projects" placeholder="Search projects" maxLength={80} className="field !pl-11" />
        </div>
        <select value={kind} onChange={(event) => setKind(event.target.value)} aria-label="Kind of project" className="field">
          <option value="">Any kind</option>
          {KINDS.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select value={options.find((tag) => plain(tag) === plain(tech)) ?? ""} onChange={(event) => setTech(event.target.value)} aria-label="Technology" className="field">
          <option value="">Any technology</option>
          {options.map((tag) => (
            <option key={tag}>{tag}</option>
          ))}
        </select>
      </div>
      <div className="mt-4 flex min-h-10 flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
        <p role="status">
          {found.length} of {projects.length} projects{tech ? ` using ${tech}` : ""}
        </p>
        {filtered ? (
          <button
            type="button"
            className="link inline-flex items-center gap-1"
            onClick={() => {
              setQuery("");
              setKind("");
              setTech("");
            }}
          >
            <X className="size-3.5" aria-hidden="true" /> Clear filters
          </button>
        ) : null}
      </div>

      {found.length ? (
        <ul className="mt-4 grid gap-x-8 gap-y-14 md:grid-cols-2">
          {found.map((project, i) => {
            const preview = previews[project.slug];
            const picked = compared.includes(project.slug);
            return (
              <li key={project.slug} className="flex flex-col">
                <Link href={`/projects/${project.slug}`} className="group block">
                  <div className="panel relative aspect-[8/5] overflow-hidden transition-colors group-hover:border-accent">
                    {preview ? <Image src={preview} alt="" fill sizes="(min-width: 768px) 45vw, 92vw" loading={i < 2 ? "eager" : "lazy"} className="object-cover object-top transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]" /> : null}
                  </div>
                  <h2 className="title mt-5 flex items-center gap-2 text-2xl group-hover:text-accent">
                    {project.title} <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </h2>
                </Link>
                <p className="mt-1 text-sm text-muted">{project.kind}</p>
                <p className="mt-3 leading-7 text-muted">{project.description}</p>
                <div className="mb-5 mt-4">
                  <TechTags project={project} marked={project.tags.filter((tag) => tech && plain(tag) === plain(tech))} />
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-2">
                <StudioLink slug={project.slug} className="btn btn-solid btn-small" />
                <button type="button" className="choice" aria-pressed={picked} disabled={!picked && compared.length >= MAX_COMPARE} onClick={() => setCompared(picked ? compared.filter((slug) => slug !== project.slug) : [...compared, project.slug])}>
                  {picked ? <Check className="size-4" aria-hidden="true" /> : <Scale className="size-4" aria-hidden="true" />}
                  {picked ? "Comparing" : "Compare"}
                  <span className="sr-only"> {project.title}</span>
                </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="panel mt-4 px-6 py-16 text-center">
          <p className="title text-xl">No project matches</p>
          <p className="mt-2 text-muted">Try fewer words or another technology.</p>
        </div>
      )}

      <section aria-labelledby="compare-title" className="mt-20 scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="compare-title" className="title text-2xl">
            Compare projects
          </h2>
          {chosen.length ? (
            <button type="button" className="btn btn-line btn-small" onClick={() => setCompared([])}>
              Clear
            </button>
          ) : null}
        </div>
        <div aria-live="polite">
          {chosen.length > 1 ? (
            <Compare chosen={chosen} />
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3 text-muted">
              <p>{chosen.length ? `${chosen[0].title} is selected. Pick one more to compare.` : `Pick two or three projects above to see their technologies side by side.`}</p>
              {chosen.length ? null : (
                <button type="button" className="btn btn-line btn-small" onClick={() => setCompared(["rovado", "my-portfolio"])}>
                  Compare the full-stack ones
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
