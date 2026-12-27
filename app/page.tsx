import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";
import { ContactLinks } from "@/components/contact/contact-links";
import { IdentitySignal } from "@/components/contact/identity-signal";
import { About } from "@/components/home/about";
import { ArchitectureBoard } from "@/components/home/architecture-board";
import { Finale } from "@/components/home/finale";
import { Hero } from "@/components/home/hero";
import { SkillsBoard } from "@/components/home/skills-board";
import { TimelineBoard } from "@/components/home/timeline-board";
import { NetworkLab } from "@/components/lab/network-lab";
import { PortalsBoard } from "@/components/projects/portals-board";
import { Intro } from "@/components/site/intro";
import { SectionRail } from "@/components/site/section-rail";
import { SectionHeading } from "@/components/ui/section-heading";
import { allPreviews } from "@/lib/previews";

const section = "defer shell py-24 sm:py-32";

export default function Home() {
  return (
    <>
      <Intro />
      <SectionRail />
      <main id="main">
        <Hero />
        <About />

        <section id="architecture" aria-labelledby="architecture-title" className={section}>
          <SectionHeading id="architecture-title" title="Follow one request">
            Software is easier to understand when you can watch it work. Pick a system, send a request, and see which part does what.
          </SectionHeading>
          <div className="mt-10">
            <ArchitectureBoard />
          </div>
        </section>

        <section id="skills" aria-labelledby="skills-title" className={section}>
          <SectionHeading id="skills-title" title="What I build with">
            Technologies from my projects and internships, grouped by the part of a product they serve. Lines join the ones used together in a repository.
          </SectionHeading>
          <div className="mt-8">
            <SkillsBoard />
          </div>
        </section>

        <section id="projects" aria-labelledby="projects-title" className={section}>
          <SectionHeading id="projects-title" title="Four projects, all public" className="mx-auto text-center [&_p]:mx-auto">
            Each gate opens onto a real project. Enter its studio to use it here, or read how it was built.
          </SectionHeading>
          <div className="mt-6">
            <PortalsBoard previews={allPreviews()} />
          </div>
        </section>

        <section id="lab" aria-labelledby="lab-title" className={section}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading id="lab-title" title="Teach a small network">
              A real neural network with 51 parameters, trained in your browser. It is a teaching model, not a picture of what happens inside Gemini.
            </SectionHeading>
            <Link href="/lab" className="btn btn-line">
              Open the full lab <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-8">
            <NetworkLab />
          </div>
        </section>

        <section id="experience" aria-labelledby="experience-title" className={section}>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading id="experience-title" title="The path so far">
              Internships, freelance work, study and certifications, newest first.
            </SectionHeading>
            <Link href="/experience" className="btn btn-line">
              Printable résumé <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <TimelineBoard />
        </section>

        <section id="contact" aria-labelledby="contact-title" className={section}>
          <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
            <div>
              <SectionHeading id="contact-title" title="Have something to build?">
                A project, an AI integration, or a role. Send a message and I will get back to you.
              </SectionHeading>
              <IdentitySignal className="mt-6 h-[19rem] sm:h-[22rem]" />
              <div className="mt-6">
                <ContactLinks />
              </div>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
      <Finale />
    </>
  );
}
