import { Bot, Database, Layers, Server, Workflow } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { WordReveal } from "@/components/ui/word-reveal";
import { profile } from "@/data/profile";

const pipeline = [
  { icon: Layers, title: "Interface", stack: "React · Next.js · Tailwind CSS" },
  { icon: Server, title: "API layer", stack: "Node.js · REST APIs · Authentication" },
  { icon: Database, title: "Data", stack: "Supabase · MySQL · Firebase" },
  { icon: Bot, title: "AI", stack: "LLM APIs · RAG · Generative AI" },
];

const approach = [
  {
    title: "Full-stack focus",
    text: "I like owning the whole path: the interface a person touches, the API behind it, and the database schema and authentication that keep it dependable.",
  },
  {
    title: "AI, applied practically",
    text: "My interest is in adding LLM APIs and retrieval-augmented generation to real products, so AI becomes a useful feature rather than a demo.",
  },
  {
    title: "Problem-solving with technology",
    text: "I work in Git and GitHub, design in Figma, ship through Vercel, and use AI-assisted tools to explore ideas faster.",
  },
];

const statement = `${profile.intro} I care about clear interfaces, solid foundations and software that does something useful from the first click.`;

export function About() {
  return (
    <section id="about" className="relative px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="01" eyebrow="About" title={<>Building across the <span className="serif text-gradient">whole stack</span></>} />

        <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Statement */}
          <div className="glass relative overflow-hidden rounded-3xl p-7 sm:p-10 lg:col-span-7">
            <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
            <WordReveal text={statement} className="relative text-pretty text-2xl font-medium leading-[1.4] tracking-tight sm:text-3xl" />
            <dl className="relative mt-10 grid grid-cols-2 gap-6 border-t border-border pt-6 text-sm">
              <div>
                <dt className="eyebrow !text-muted">Based in</dt>
                <dd className="mt-1.5 font-medium">{profile.location}</dd>
              </div>
              <div>
                <dt className="eyebrow !text-muted">Focus</dt>
                <dd className="mt-1.5 font-medium">Web · Mobile · AI</dd>
              </div>
            </dl>
          </div>

          {/* Pipeline */}
          <Reveal className="glass relative overflow-hidden rounded-3xl p-7 sm:p-8 lg:col-span-5">
            <p className="eyebrow flex items-center gap-2"><Workflow className="h-4 w-4" aria-hidden="true" /> How a product connects</p>
            <ol className="mt-6 flex flex-col">
              {pipeline.map((step, i) => (
                <li key={step.title}>
                  <div className="spotlight flex items-center gap-4 rounded-2xl border border-border bg-[var(--subtle-bg)] p-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                      <step.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold">{step.title}</p>
                      <p className="truncate font-mono text-xs text-muted">{step.stack}</p>
                    </div>
                  </div>
                  {i < pipeline.length - 1 ? (
                    <div className="relative mx-auto h-7 w-px bg-gradient-to-b from-accent/50 to-blue/50" aria-hidden="true">
                      <span className="absolute -left-[2px] h-[5px] w-[5px] rounded-full bg-accent-strong shadow-[0_0_10px_2px_rgba(34,211,238,0.9)] [animation:travel-y_1.8s_linear_infinite] motion-reduce:hidden" style={{ animationDelay: `${i * 0.5}s` }} />
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
          </Reveal>

          {approach.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08} className="glass rounded-3xl p-7 lg:col-span-4">
              <span className="font-mono text-xs text-accent">0{i + 1}</span>
              <h3 className="mt-4 text-xl font-semibold tracking-tight">{item.title}</h3>
              <p className="mt-3 text-pretty leading-7 text-muted">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
