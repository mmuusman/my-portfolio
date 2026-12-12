import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/reveal";

export function SectionHeading({ index, eyebrow, title, children }: { index: string; eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="max-w-3xl">
      <Reveal>
        <p className="eyebrow flex items-center gap-3">
          <span className="text-muted">{index}</span>
          <span className="h-px w-10 bg-gradient-to-r from-accent to-transparent" aria-hidden="true" />
          {eyebrow}
        </p>
      </Reveal>
      <Reveal delay={0.08}>
        <h2 className="mt-5 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">{title}</h2>
      </Reveal>
      {children ? (
        <Reveal delay={0.16}>
          <p className="mt-5 max-w-xl text-pretty text-lg leading-8 text-muted">{children}</p>
        </Reveal>
      ) : null}
    </div>
  );
}
