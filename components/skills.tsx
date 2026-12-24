"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { TechIcon } from "@/components/ui/tech-icon";
import { skillGroups } from "@/data/skills";

const marquee = ["React.js", "Next.js", "TypeScript", "JavaScript", "Node.js", "Tailwind CSS", "Supabase", "MySQL", "Firebase", "Flutter", "Git", "GitHub", "Vercel", "Figma", "Cursor", "Replit"];

function spot(event: PointerEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

export function Skills() {
  const [index, setIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const group = skillGroups[index];

  function onKeyDown(event: KeyboardEvent) {
    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const last = skillGroups.length - 1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? last : event.key === "ArrowRight" || event.key === "ArrowDown" ? (index === last ? 0 : index + 1) : index === 0 ? last : index - 1;
    setIndex(next);
    tabs.current[next]?.focus();
  }

  return (
    <section id="skills" className="relative px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="02" eyebrow="Skills" title={<>The tools I <span className="serif text-gradient">build with</span></>}>
          Technologies from my projects and internships, grouped by the part of a product they serve.
        </SectionHeading>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-[17rem_1fr]">
          <div role="tablist" aria-label="Skill categories" aria-orientation="vertical" onKeyDown={onKeyDown} className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
            {skillGroups.map((g, i) => {
              const selected = i === index;
              return (
                <button
                  key={g.title}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  id={`tab-${g.title}`}
                  aria-selected={selected}
                  aria-controls="skills-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setIndex(i)}
                  className={`group relative flex shrink-0 items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors lg:py-4 ${selected ? "border-accent/40 text-foreground" : "border-border text-muted hover:text-foreground"}`}
                >
                  {selected ? <motion.span layoutId="skill-tab" className="absolute inset-0 rounded-2xl bg-accent/10 shadow-[0_0_40px_-12px_rgba(34,211,238,0.6)]" transition={{ type: "spring", stiffness: 380, damping: 32 }} aria-hidden="true" /> : null}
                  <span className="relative font-mono text-xs text-accent">0{i + 1}</span>
                  <span className="relative">
                    <span className="block whitespace-nowrap font-semibold">{g.title}</span>
                    <span className="hidden text-xs text-muted lg:block">{g.description}</span>
                  </span>
                  <span className="relative ml-auto hidden font-mono text-xs text-muted lg:block">{g.items.length}</span>
                </button>
              );
            })}
          </div>

          <div id="skills-panel" role="tabpanel" aria-labelledby={`tab-${group.title}`} className="glass relative min-h-[22rem] overflow-hidden rounded-3xl p-5 sm:p-8">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-accent/10" aria-hidden="true" />
            <div className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full border border-dashed border-accent/15 spin-slow" aria-hidden="true" />
            <div className="relative flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{group.title}</p>
                <p className="mt-2 text-muted">{group.description}</p>
              </div>
            </div>
            <AnimatePresence mode="wait">
              <motion.ul
                key={group.title}
                initial="hidden"
                animate="show"
                exit="hidden"
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } }}
                className="relative mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
              >
                {group.items.map((item) => (
                  <motion.li
                    key={item}
                    variants={{ hidden: { opacity: 0, y: 16, scale: 0.96 }, show: { opacity: 1, y: 0, scale: 1 } }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    onPointerMove={spot}
                    className="spotlight group flex items-center gap-4 rounded-2xl border border-border bg-[var(--subtle-bg)] p-4 transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-accent/40"
                  >
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[var(--subtle-hover)] text-accent transition-transform duration-300 group-hover:scale-110 group-hover:rotate-[-6deg]">
                      <TechIcon name={item} className="h-6 w-6" />
                    </span>
                    <span className="min-w-0 text-pretty font-medium leading-snug">{item}</span>
                  </motion.li>
                ))}
              </motion.ul>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Ecosystem marquee */}
      <Reveal className="marquee relative mx-auto mt-16 max-w-6xl overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <div className="marquee-track flex w-max gap-3">
          {[...marquee, ...marquee].map((name, i) => (
            <span key={`${name}-${i}`} aria-hidden={i >= marquee.length ? true : undefined} className="glass flex items-center gap-2.5 rounded-full py-2.5 pl-3.5 pr-5 text-sm text-muted">
              <TechIcon name={name} className="h-4 w-4 text-accent" />
              {name}
            </span>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
