import Image from "next/image";
import { ArrowUpRight, Github } from "lucide-react";

type Project = {
  title: string;
  description: string;
  image: string;
  tags: string[];
  demo: string;
  source: string;
};

const projects: Project[] = [
  {
    title: "Insight Analytics",
    description:
      "A real-time analytics dashboard with customizable widgets and live data streaming.",
    image: "/projects/analytics.png",
    tags: ["Next.js", "TypeScript", "Charts"],
    demo: "#",
    source: "#",
  },
  {
    title: "Nova Storefront",
    description:
      "A headless e-commerce platform with a lightning-fast checkout and CMS integration.",
    image: "/projects/ecommerce.png",
    tags: ["React", "Node.js", "Stripe"],
    demo: "#",
    source: "#",
  },
  {
    title: "Chatter AI",
    description:
      "An AI chat assistant with streaming responses, tools, and conversation memory.",
    image: "/projects/chat.png",
    tags: ["Next.js", "AI SDK", "Postgres"],
    demo: "#",
    source: "#",
  },
  {
    title: "Ledger Finance",
    description:
      "A personal finance tracker with budgets, insights, and secure bank sync.",
    image: "/projects/finance.png",
    tags: ["React", "Node.js", "Prisma"],
    demo: "#",
    source: "#",
  },
  {
    title: "Wander Trips",
    description:
      "A travel planning app with interactive maps and collaborative itineraries.",
    image: "/projects/travel.png",
    tags: ["Next.js", "Mapbox", "Tailwind"],
    demo: "#",
    source: "#",
  },
  {
    title: "Flow Boards",
    description:
      "A kanban task manager with drag-and-drop, realtime sync, and team spaces.",
    image: "/projects/tasks.png",
    tags: ["React", "WebSockets", "Node.js"],
    demo: "#",
    source: "#",
  },
];

export function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24">
      <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 font-mono text-sm text-accent">// selected work</p>
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Projects I&apos;m proud of
          </h2>
        </div>
        <p className="max-w-sm text-pretty text-sm text-muted">
          A handful of products spanning dashboards, commerce, AI, and
          productivity tooling.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <article
            key={project.title}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card/60 transition-all duration-300 hover:-translate-y-1.5 hover:border-accent/50 hover:shadow-xl hover:shadow-accent/10"
          >
            <div className="relative aspect-[16/10] overflow-hidden">
              <Image
                src={project.image}
                alt={`${project.title} interface preview`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent opacity-70" />
              <div className="absolute right-3 top-3 flex gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <a
                  href={project.source}
                  aria-label={`${project.title} source code`}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-background/80 text-foreground backdrop-blur transition-colors hover:text-accent"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={project.demo}
                  aria-label={`${project.title} live demo`}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-background/80 text-foreground backdrop-blur transition-colors hover:text-accent"
                >
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <h3 className="text-lg font-semibold tracking-tight">
                {project.title}
              </h3>
              <p className="mt-2 flex-1 text-pretty text-sm leading-relaxed text-muted">
                {project.description}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-border bg-background/50 px-2.5 py-1 font-mono text-[11px] text-muted"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
