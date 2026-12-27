import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskPanel } from "@/components/ai/ask-panel";
import { ArchitectureBoard } from "@/components/home/architecture-board";
import { CaseStudy } from "@/components/projects/case-study";
import { PreviewFrame, RepoTree } from "@/components/projects/preview-frame";
import { ProjectGate } from "@/components/projects/project-hero";
import { ProjectLinks, TechTags } from "@/components/projects/project-links";
import { StudioLink } from "@/components/projects/studio-link";
import { JsonLd } from "@/components/site/json-ld";
import { PageHeader, pageShell } from "@/components/site/page-header";
import { ShareButton } from "@/components/ui/share-button";
import { systemById } from "@/data/architectures";
import { profile } from "@/data/profile";
import { projectBySlug, projects } from "@/data/projects";
import { pageMetadata } from "@/lib/metadata";
import { findPreview } from "@/lib/previews";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = projectBySlug((await params).slug);
  if (!project) return {};
  return pageMetadata({ title: project.title, description: project.description, path: `/projects/${project.slug}`, type: "article", ownImage: true });
}

const LANGUAGES = ["TypeScript", "JavaScript", "Python", "HTML5", "CSS3"];

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = projectBySlug((await params).slug);
  if (!project) notFound();
  const { caseStudy } = project;
  const system = caseStudy.system ? systemById(caseStudy.system) : undefined;
  const preview = findPreview(project.slug);
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const url = `${profile.siteUrl}/projects/${project.slug}`;
  const suggestions = [
    system ? "Explain the architecture of this project" : "How does this project work?",
    "Why were these technologies a good fit?",
    project.tags.includes("Google Gemini API") ? "How is AI integrated here?" : "What does this project teach?",
    "What are its limits?",
  ];

  return (
    <main id="main" className={pageShell}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "SoftwareSourceCode", name: project.title, description: project.description, url, codeRepository: project.repo, programmingLanguage: project.tags.filter((tag) => LANGUAGES.includes(tag)), author: { "@type": "Person", name: profile.name, url: profile.siteUrl } },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Projects", item: `${profile.siteUrl}/projects` },
                { "@type": "ListItem", position: 2, name: project.title, item: url },
              ],
            },
          ],
        }}
      />
      <Link href="/projects" className="mb-8 inline-flex min-h-11 items-center gap-2 text-muted hover:text-accent">
        <ArrowLeft className="size-4" aria-hidden="true" /> All projects
      </Link>
      <div className="grid items-center gap-x-10 gap-y-4 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <PageHeader title={project.title}>{project.description}</PageHeader>
          <div className="mt-6">
            <TechTags project={project} />
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            <StudioLink slug={project.slug} className="btn btn-solid" />
            <ProjectLinks project={project} />
            <ShareButton title={project.title} path={`/projects/${project.slug}`} />
          </div>
        </div>
        <ProjectGate slug={project.slug} image={preview} />
      </div>

      <section aria-labelledby="preview-title" className="mt-20">
        <h2 id="preview-title" className="title text-2xl">
          See it running
        </h2>
        <div className="mt-5 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <PreviewFrame project={project} preview={preview} />
          <div className="panel p-5">
            <h3 className="font-medium">In the repository</h3>
            <div className="mt-4">
              <RepoTree project={project} />
            </div>
          </div>
        </div>
      </section>

      <div className="mt-20">
        <CaseStudy project={project} />
      </div>

      {system ? (
        <section aria-labelledby="system-title" className="mt-20">
          <h2 id="system-title" className="title text-2xl">
            Architecture
          </h2>
          <div className="mt-2">
            <ArchitectureBoard models={[system]} stageClass="h-[22rem] sm:h-[28rem] lg:h-[31rem]" />
          </div>
        </section>
      ) : null}

      <div className="mt-20">
        <AskPanel context={{ kind: "project", slug: project.slug }} title={`Ask about ${project.short}`} intro="An AI assistant answers from the facts on this page. When it adds general engineering knowledge, it says so." suggestions={suggestions} />
      </div>

      <nav aria-label="Next project" className="mt-20 border-t border-line pt-8">
        <Link href={`/projects/${next.slug}`} className="group flex items-center justify-between gap-6">
          <span>
            <span className="block text-muted">Next project</span>
            <span className="display mt-1 block text-[clamp(1.7rem,4.4vw,3rem)] leading-tight group-hover:text-accent">{next.title}</span>
          </span>
          <ArrowRight className="size-8 shrink-0 transition-transform group-hover:translate-x-2 group-hover:text-accent" aria-hidden="true" />
        </Link>
      </nav>
    </main>
  );
}
