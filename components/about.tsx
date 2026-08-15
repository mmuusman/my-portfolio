import { Atom, Layers, Server, Wind } from "lucide-react";

const stack = [
  { name: "React", icon: Atom },
  { name: "Next.js", icon: Layers },
  { name: "Tailwind", icon: Wind },
  { name: "Node.js", icon: Server },
];

const stats = [
  { value: "5+", label: "Years experience" },
  { value: "40+", label: "Projects shipped" },
  { value: "20+", label: "Happy clients" },
];

export function About() {
  return (
    <section id="about" className="mx-auto max-w-5xl scroll-mt-24 px-6 py-24">
      <div className="grid gap-12 md:grid-cols-[1.4fr_1fr] md:gap-16">
        <div>
          <p className="mb-3 font-mono text-sm text-accent">// about me</p>
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Turning ideas into production-ready products.
          </h2>
          <div className="mt-6 space-y-4 text-pretty leading-relaxed text-muted">
            <p>
              I&apos;m a Full Stack Web Developer who loves the whole journey — from
              a rough sketch to a shipped feature. I care deeply about
              performance, accessibility, and the small details that make an
              interface feel effortless.
            </p>
            <p>
              On the frontend I live in React and Next.js; on the backend I build
              typed APIs with Node.js and design clean database schemas. When
              I&apos;m not coding, I&apos;m writing about the craft or
              contributing to open source.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-border bg-card/60 p-4 text-center"
              >
                <div className="text-2xl font-semibold text-foreground">
                  {s.value}
                </div>
                <div className="mt-1 text-xs text-muted">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-medium uppercase tracking-wider text-muted">
            Tech stack
          </h3>
          <ul className="grid grid-cols-2 gap-3">
            {stack.map(({ name, icon: Icon }) => (
              <li
                key={name}
                className="group flex items-center gap-3 rounded-2xl border border-border bg-card/60 px-4 py-4 transition-colors hover:border-accent/50"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/10 text-accent transition-transform group-hover:scale-110">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium">{name}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-2">
            {["TypeScript", "PostgreSQL", "Prisma", "Docker", "AWS", "Git"].map(
              (tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border bg-card/40 px-3 py-1.5 font-mono text-xs text-muted"
                >
                  {tag}
                </span>
              ),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
