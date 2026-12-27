import type { Metadata } from "next";
import Link from "next/link";
import { IdentityCard } from "@/components/home/identity-card";
import { PageHeader, pageShell } from "@/components/site/page-header";
import { approach, principles } from "@/data/narrative";
import { profile } from "@/data/profile";
import { projectBySlug } from "@/data/projects";
import { skillUniverse } from "@/data/skills";
import { pageMetadata } from "@/lib/metadata";

const description = `${profile.name} is a full stack developer and AI integrator in ${profile.location}. How he approaches software, and the projects that show it.`;
export const metadata: Metadata = pageMetadata({ title: "About", shareTitle: `About ${profile.name}`, description, path: "/about", type: "profile" });

export default function AboutPage() {
  return (
    <main id="main" className={pageShell}>
      <div className="grid items-start gap-14 lg:grid-cols-[1.45fr_1fr] lg:gap-20">
        <div>
          <PageHeader title="About me">{profile.intro} I care about clear interfaces, solid foundations and software that does something useful from the first click.</PageHeader>

          <section aria-labelledby="work-title" className="mt-16">
            <h2 id="work-title" className="title text-2xl">
              What I work on
            </h2>
            <dl className="mt-5 divide-y divide-line border-y border-line">
              {approach.map((item) => (
                <div key={item.title} className="grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[12rem_1fr]">
                  <dt className="font-medium">{item.title}</dt>
                  <dd className="leading-7 text-muted">{item.text}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="how-title" className="mt-16">
            <h2 id="how-title" className="title text-2xl">
              How I approach it
            </h2>
            <div className="mt-6 space-y-9">
              {principles.map((item) => {
                const project = projectBySlug(item.project)!;
                return (
                  <div key={item.title}>
                    <h3 className="text-lg font-medium">{item.title}</h3>
                    <p className="prose-body mt-1.5">{item.text}</p>
                    <p className="mt-2 text-sm text-muted">
                      See it in{" "}
                      <Link href={`/projects/${project.slug}`} className="link">
                        {project.title}
                      </Link>
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="tools-title" className="mt-16">
            <h2 id="tools-title" className="title text-2xl">
              Technologies
            </h2>
            <dl className="mt-5 divide-y divide-line border-y border-line">
              {skillUniverse.map((group) => (
                <div key={group.id} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[12rem_1fr]">
                  <dt className="font-medium">{group.title}</dt>
                  <dd className="leading-7 text-muted">{group.skills.map((skill) => skill.name).join(", ")}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="mt-12 flex flex-wrap gap-2">
            <Link href="/experience" className="btn btn-solid">
              Experience and résumé
            </Link>
            <Link href="/contact" className="btn btn-line">
              Contact me
            </Link>
          </div>
        </div>
        <IdentityCard />
      </div>
    </main>
  );
}
