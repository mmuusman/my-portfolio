import Link from "next/link";
import { IdentityCard } from "@/components/home/identity-card";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { approach } from "@/data/narrative";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="defer shell py-24 sm:py-36">
      <div className="grid items-start gap-14 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
        <div>
          <SectionHeading id="about-title" title="I like owning the whole path">
            From the interface a person touches, to the API behind it, to the schema and authentication that keep it dependable. AI earns a place in that path when it does something useful.
          </SectionHeading>
          <dl className="mt-12 divide-y divide-line border-y border-line">
            {approach.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.05} className="grid gap-x-10 gap-y-1.5 py-5 sm:grid-cols-[13rem_1fr]">
                <dt className="title text-lg">{item.title}</dt>
                <dd className="leading-7 text-muted">{item.text}</dd>
              </Reveal>
            ))}
          </dl>
          <Link href="/about" className="link mt-8 inline-block">
            How I approach engineering work
          </Link>
        </div>
        <IdentityCard />
      </div>
    </section>
  );
}
