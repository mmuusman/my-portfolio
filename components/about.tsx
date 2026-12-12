import { Blocks, Bot, Database, MonitorSmartphone } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";

const focusAreas = [
  {
    icon: Blocks,
    title: "Full-stack web applications",
    text: "Responsive frontends built with React and Next.js, backed by Node.js services and REST APIs.",
  },
  {
    icon: Database,
    title: "Backend and data",
    text: "API integration, authentication, and database design across Supabase, MySQL, Firebase and more.",
  },
  {
    icon: Bot,
    title: "AI integration",
    text: "LLM API integration, Generative AI features and Retrieval-Augmented Generation (RAG) in real products.",
  },
  {
    icon: MonitorSmartphone,
    title: "Web and mobile",
    text: "Applications for the browser and for mobile devices using Flutter and React Native.",
  },
];

export function About() {
  return (
    <section id="about" className="scroll-mt-20 border-t border-border px-5 py-24 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading eyebrow="About" title="Practical software, built to last." />
        </Reveal>
        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <Reveal className="space-y-5 text-pretty leading-8 text-muted">
            <p>
              I&apos;m a Full Stack Developer who builds modern web and mobile applications, develops backend systems and integrates AI
              capabilities into software people can actually use.
            </p>
            <p>
              On the frontend I focus on responsive interfaces and clear structure. On the backend I work with APIs, authentication and
              database design, so the product is dependable as well as good-looking.
            </p>
            <p>
              I also work on AI-powered features, including LLM API integration and Retrieval-Augmented Generation (RAG). I care about
              maintainable code and practical solutions that solve a real problem.
            </p>
          </Reveal>
          <ul className="grid gap-4 sm:grid-cols-2">
            {focusAreas.map(({ icon: Icon, title, text }, index) => (
              <Reveal as="li" key={title} delay={index * 70} className="rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent/40">
                <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
                <h3 className="mt-4 font-medium text-foreground">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
