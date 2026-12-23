import fs from "node:fs";
import path from "node:path";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { projects } from "@/data/projects";

/**
 * A card shows a real screenshot only if you add one at public/projects/<slug>.(png|jpg|webp).
 * Otherwise it shows the repository's real top-level structure. No placeholder art is invented.
 */
function findPreview(slug: string): string | null {
  for (const ext of ["png", "jpg", "jpeg", "webp"]) {
    if (fs.existsSync(path.join(process.cwd(), "public", "projects", `${slug}.${ext}`))) return `/projects/${slug}.${ext}`;
  }
  return null;
}

export function Projects() {
  return (
    <section id="projects" className="relative px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="03" eyebrow="Projects" title={<>Selected <span className="serif text-gradient">work</span></>}>
          Real repositories from my GitHub. Click Live on any card to load and interact with the project directly inside the preview frame.
        </SectionHeading>
        <div className="mt-14 space-y-8 sm:space-y-12">
          {projects.map((project, index) => (
            <ProjectCard key={project.slug} project={project} index={index} preview={findPreview(project.slug)} />
          ))}
        </div>
      </div>
    </section>
  );
}
