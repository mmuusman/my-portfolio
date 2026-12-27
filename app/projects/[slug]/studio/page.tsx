import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/site/json-ld";
import { pageShell } from "@/components/site/page-header";
import { StateBadge } from "@/components/studio/state-badge";
import { Studio } from "@/components/studio/studio";
import { profile } from "@/data/profile";
import { projectBySlug } from "@/data/projects";
import { studioBySlug, studios } from "@/data/studios";
import { pageMetadata } from "@/lib/metadata";
import { allPreviews } from "@/lib/previews";

export const dynamicParams = false;
export const generateStaticParams = () => studios.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/projects/[slug]/studio">): Promise<Metadata> {
  const studio = studioBySlug((await params).slug);
  const project = studio && projectBySlug(studio.slug);
  if (!studio || !project) return {};
  return pageMetadata({ title: studio.title, description: `Use ${project.title} inside this portfolio. ${studio.experiences[0].about}`, path: `/projects/${studio.slug}/studio` });
}

export default async function StudioPage({ params }: PageProps<"/projects/[slug]/studio">) {
  const studio = studioBySlug((await params).slug);
  const project = studio && projectBySlug(studio.slug);
  if (!studio || !project) notFound();
  const url = `${profile.siteUrl}/projects/${studio.slug}`;

  return (
    <main id="main" className={`${pageShell} pt-24! sm:pt-26!`}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Projects", item: `${profile.siteUrl}/projects` },
            { "@type": "ListItem", position: 2, name: project.title, item: url },
            { "@type": "ListItem", position: 3, name: studio.title, item: `${url}/studio` },
          ],
        }}
      />
      <Link href={`/projects/${studio.slug}`} className="inline-flex min-h-11 items-center gap-2 text-muted hover:text-accent">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to the project
      </Link>
      <div className="mt-2">
        <Studio key={studio.slug} slug={studio.slug} previews={allPreviews()} />
      </div>

      <nav aria-label="Other studios" className="mt-20 border-t border-line pt-8">
        <h2 className="title text-2xl">Other studios</h2>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {studios
            .filter((item) => item.slug !== studio.slug)
            .map((item) => (
              <li key={item.slug}>
                <Link href={`/projects/${item.slug}/studio`} className="group flex flex-wrap items-center gap-x-6 gap-y-2 py-4 hover:text-accent">
                  <span className="title text-xl">{item.title}</span>
                  <span className="flex flex-wrap gap-2">
                    {[...new Set(item.experiences.map((entry) => entry.state))].map((state) => (
                      <StateBadge key={state} state={state} />
                    ))}
                  </span>
                  <ArrowRight className="ml-auto size-5 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent" aria-hidden="true" />
                </Link>
              </li>
            ))}
        </ul>
        <Link href="/projects" className="link mt-6 inline-block">
          All projects
        </Link>
      </nav>
    </main>
  );
}
