import { Atom, Layers, Server, Wind } from "lucide-react";

const stack = [
  { name: "React", icon: Atom },
  { name: "Next.js", icon: Layers },
  { name: "Tailwind", icon: Wind },
  { name: "Node.js", icon: Server },
];

// Stats ko student/internship seeker ke hisaab se update kar diya hai
const stats = [
  { value: "BSCS", label: "Iqra University" },
  { value: "10+", label: "Academic Projects" },
  { value: "Ready", label: "For Internship" },
];

export function About() {
  return (
    <section id="about" className="mx-auto max-w-5xl scroll-mt-24 px-6 py-24">
      <div className="grid gap-12 md:grid-cols-[1.4fr_1fr] md:gap-16">
        <div>
          <p className="mb-3 font-mono text-sm text-accent">// about me</p>
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Computer Science student passionate about web development.
          </h2>
          <div className="mt-6 space-y-4 text-pretty leading-relaxed text-muted">
            <p>
              I&apos;m a BSCS student at Iqra University with a strong focus on Full Stack Web Development. I love the entire process of building software — from designing database schemas to crafting responsive, user-friendly interfaces.
            </p>
            <p>
              Currently, my main stack includes React, Next.js, and Node.js. Recently, I&apos;ve been working on practical projects like a full-stack Learning Management System and exploring mobile development with Flutter. I am actively looking for an internship opportunity to apply my skills, learn from experienced teams, and grow as a software engineer.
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
            {/* Tags ko aapki actual skills ke hisaab se adjust kar diya hai */}
            {["TypeScript", "MySQL", "Flutter", "Dart", "Tailwind CSS", "Git"].map(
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