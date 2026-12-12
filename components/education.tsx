import { Award, GraduationCap } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { certifications, education } from "@/data/experience";

export function Education() {
  return (
    <section id="education" className="scroll-mt-20 border-t border-border px-5 py-24 sm:px-8 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading eyebrow="Education" title="Education and certifications." />
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <Reveal className="rounded-xl border border-border bg-surface p-6 sm:p-8">
            <h3 className="flex items-center gap-2.5 font-medium text-foreground">
              <GraduationCap className="h-5 w-5 text-accent" aria-hidden="true" /> Education
            </h3>
            <ul className="mt-6 space-y-6">
              {education.map((item) => (
                <li key={item.school}>
                  <p className="font-mono text-xs text-accent">
                    {item.period}
                    {item.status ? ` · ${item.status}` : ""}
                  </p>
                  <p className="mt-2 font-medium text-foreground">{item.school}</p>
                  <p className="mt-1 text-sm leading-6 text-muted">{item.credential}</p>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={80} className="rounded-xl border border-border bg-surface p-6 sm:p-8">
            <h3 className="flex items-center gap-2.5 font-medium text-foreground">
              <Award className="h-5 w-5 text-accent" aria-hidden="true" /> Certifications
            </h3>
            <ul className="mt-6 space-y-6">
              {certifications.map((item) => (
                <li key={item.name}>
                  <p className="font-mono text-xs text-accent">{item.date}</p>
                  <p className="mt-2 font-medium text-foreground">{item.name}</p>
                  <p className="mt-1 text-sm text-muted">{item.issuer}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
