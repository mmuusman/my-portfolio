import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/reveal";

export function SectionHeading({ id, title, children, className = "" }: { id?: string; title: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <Reveal className={`max-w-3xl ${className}`}>
      <h2 id={id} className="display text-[clamp(2.1rem,5.4vw,4rem)] leading-[1.02]">
        {title}
      </h2>
      {children ? <p className="prose-body mt-5 text-base sm:text-lg">{children}</p> : null}
    </Reveal>
  );
}
