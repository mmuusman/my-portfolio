"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { Award, BriefcaseBusiness, GraduationCap } from "lucide-react";
import { useRef } from "react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { certifications, education, roles } from "@/data/experience";

export function Experience() {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.7", "end 0.6"] });
  const draw = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });

  return (
    <section id="experience" className="relative px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="04" eyebrow="Experience" title={<>Where I&apos;ve been <span className="serif text-gradient">building</span></>}>
          Internships and freelance work, newest first.
        </SectionHeading>

        <ol ref={listRef} className="relative mt-14 space-y-8 pl-8 sm:pl-14">
          {/* rail */}
          <span className="absolute bottom-2 left-[11px] top-2 w-px bg-border sm:left-[19px]" aria-hidden="true" />
          <motion.span style={{ scaleY: draw }} className="absolute bottom-2 left-[11px] top-2 w-px origin-top bg-gradient-to-b from-teal via-accent to-blue shadow-[0_0_14px_1px_rgba(34,211,238,0.7)] sm:left-[19px]" aria-hidden="true" />

          {roles.map((role, i) => (
            <li key={`${role.company}-${role.period}`} className="relative">
              <span className="absolute -left-8 top-8 grid h-6 w-6 place-items-center rounded-full border border-accent/50 bg-background sm:-left-14 sm:h-10 sm:w-10" aria-hidden="true">
                <BriefcaseBusiness className="hidden h-4 w-4 text-accent sm:block" />
                <span className="h-1.5 w-1.5 rounded-full bg-accent sm:hidden" />
              </span>
              <Reveal delay={0.04 * i}>
                <article className="glass spotlight rounded-3xl p-6 transition-colors hover:border-accent/30 sm:p-8"
                  onPointerMove={(event) => {
                    const rect = event.currentTarget.getBoundingClientRect();
                    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
                    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                    <div>
                      <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{role.title}</h3>
                      <p className="mt-1 text-accent-strong">{role.company}</p>
                    </div>
                    <p className="rounded-full border border-border px-3.5 py-1.5 font-mono text-xs text-muted">{role.period}</p>
                  </div>
                  {role.location ? <p className="mt-2 text-sm text-muted">{role.location}</p> : null}
                  <ul className="mt-6 grid gap-x-8 gap-y-3 md:grid-cols-2">
                    {role.points.map((point) => (
                      <li key={point} className="flex gap-3 text-sm leading-6 text-muted">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>

        {/* Education & certifications */}
        <div className="mt-24 grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <Reveal>
              <h3 className="flex items-center gap-3 text-2xl font-semibold tracking-tight"><GraduationCap className="h-6 w-6 text-accent" aria-hidden="true" /> Education</h3>
            </Reveal>
            <ul className="mt-6 space-y-4">
              {education.map((item, i) => (
                <Reveal as="li" key={item.school} delay={i * 0.08} className="glass rounded-3xl p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs text-accent">{item.period}</p>
                    {item.status ? <span className="rounded-full border border-teal/30 bg-teal/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-teal">{item.status}</span> : null}
                  </div>
                  <p className="mt-3 text-lg font-semibold leading-snug">{item.credential}</p>
                  <p className="mt-1 text-muted">{item.school}</p>
                </Reveal>
              ))}
            </ul>
          </div>
          <div>
            <Reveal>
              <h3 className="flex items-center gap-3 text-2xl font-semibold tracking-tight"><Award className="h-6 w-6 text-accent" aria-hidden="true" /> Certifications</h3>
            </Reveal>
            <ul className="mt-6 space-y-4">
              {certifications.map((item, i) => (
                <Reveal as="li" key={item.name} delay={i * 0.08} className="glass rounded-3xl p-6">
                  <p className="font-mono text-xs text-accent">{item.date}</p>
                  <p className="mt-3 text-lg font-semibold leading-snug">{item.name}</p>
                  <p className="mt-1 text-muted">{item.issuer}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
