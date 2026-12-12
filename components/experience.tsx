import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { roles } from "@/data/experience";

export function Experience() {
  return (
    <section id="experience" className="scroll-mt-20 border-t border-border bg-surface/40 px-5 py-24 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading eyebrow="Experience" title="Where I have worked." />
        </Reveal>
        <ol className="mt-12 space-y-5">
          {roles.map((role, index) => (
            <Reveal as="li" key={`${role.company}-${role.period}`} delay={index * 60}>
              <article className="grid gap-6 rounded-xl border border-border bg-surface p-6 sm:p-8 md:grid-cols-[220px_1fr]">
                <div>
                  <p className="font-mono text-xs leading-5 text-accent">{role.period}</p>
                  {role.location ? <p className="mt-1 text-sm text-muted">{role.location}</p> : null}
                </div>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-foreground">{role.title}</h3>
                  <p className="mt-1 text-muted">{role.company}</p>
                  <ul className="mt-5 space-y-2.5 text-[15px] leading-7 text-muted">
                    {role.points.map((point) => (
                      <li key={point} className="flex gap-3">
                        <span className="mt-[11px] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
