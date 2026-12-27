import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { PageHeader, pageShell } from "@/components/site/page-header";
import { PrintButton } from "@/components/site/print-button";
import { certifications, education, roles } from "@/data/experience";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillUniverse } from "@/data/skills";
import { pageMetadata } from "@/lib/metadata";

const description = `Internships, freelance work, education and certifications of ${profile.name}, with a layout made for printing.`;
export const metadata: Metadata = pageMetadata({ title: "Experience and résumé", description, path: "/experience" });

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-12 gap-y-6 border-t border-line pt-8 md:grid-cols-[12rem_1fr] print:grid-cols-[8.5rem_1fr] print:gap-x-6 print:pt-3">
      <h2 className="title text-xl print:text-[12pt]">{title}</h2>
      <div className="space-y-8 print:space-y-3">{children}</div>
    </section>
  );
}

function Entry({ title, place, period, children }: { title: string; place: string; period: string; children?: ReactNode }) {
  return (
    <div className="break-inside-avoid">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 print:flex-nowrap">
        <h3 className="text-lg font-medium print:text-[11pt]">{title}</h3>
        <p className="text-sm text-muted print:shrink-0">{period}</p>
      </div>
      <p className="text-accent">{place}</p>
      {children}
    </div>
  );
}

/** Doubles as the résumé: every line comes from the data files, and the print styles fit it to paper. */
export default function ExperiencePage() {
  return (
    <main id="main" className={`${pageShell} max-w-5xl print:p-0`}>
      <div className="print:hidden">
        <PageHeader title="Experience" actions={<PrintButton />}>
          My work, study and certifications, in the same layout that prints as a résumé.
        </PageHeader>
      </div>
      <header className="hidden print:block">
        <h1 className="title text-[20pt]">{profile.name}</h1>
        <p>{profile.title.replace(" | ", ", ")}</p>
        <p className="text-[9.5pt]">
          {profile.location} · {profile.email}
          <br />
          {profile.siteUrl.replace("https://", "")} · {profile.github.replace("https://", "")} · {profile.linkedin.replace("https://www.", "").replace(/\/$/, "")}
        </p>
      </header>

      <div className="mt-16 space-y-14 print:mt-4 print:space-y-4">
        <Block title="Profile">
          <p className="prose-body !text-foreground">{profile.intro}</p>
        </Block>
        <Block title="Work">
          {roles.map((role) => (
            <Entry key={role.company} title={role.title} place={role.location ? `${role.company}, ${role.location}` : role.company} period={role.period}>
              <ul className="mt-3 space-y-1.5 print:mt-1 print:space-y-0">
                {role.points.map((point) => (
                  <li key={point} className="border-l border-line-strong pl-4 leading-7 text-muted print:pl-2 print:leading-5">
                    {point}
                  </li>
                ))}
              </ul>
            </Entry>
          ))}
        </Block>
        <Block title="Projects">
          {projects.map((project) => (
            <Entry key={project.slug} title={project.title} place={project.tags.join(", ")} period={project.kind}>
              <p className="mt-2 leading-7 text-muted print:mt-0.5 print:leading-5">{project.description}</p>
              <p className="mt-1.5 text-sm print:mt-0 print:text-[9.5pt]">
                <Link href={`/projects/${project.slug}`} className="link print:hidden">
                  Read the case study
                </Link>
                <span className="hidden print:inline">{project.repo.replace("https://", "")}</span>
              </p>
            </Entry>
          ))}
        </Block>
        <Block title="Education">
          {education.map((item) => (
            <Entry key={item.school} title={item.credential} place={item.school} period={item.status ? `${item.period}, ${item.status.toLowerCase()}` : item.period} />
          ))}
        </Block>
        <Block title="Certifications">
          {certifications.map((item) => (
            <Entry key={item.name} title={item.name} place={item.issuer} period={item.date} />
          ))}
        </Block>
        <Block title="Skills">
          <dl className="space-y-3 print:space-y-0.5">
            {skillUniverse.map((group) => (
              <div key={group.id} className="grid gap-x-6 sm:grid-cols-[8rem_1fr] print:grid-cols-[6rem_1fr]">
                <dt className="font-medium">{group.title}</dt>
                <dd className="text-muted">{group.skills.map((skill) => skill.name).join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Block>
      </div>
    </main>
  );
}
