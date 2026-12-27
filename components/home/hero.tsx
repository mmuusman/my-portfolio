import { ArrowDown, Github, Linkedin, MapPin } from "lucide-react";
import Link from "next/link";
import { HeroStage } from "@/components/home/hero-stage";
import { Magnetic } from "@/components/ui/magnetic";
import { profile } from "@/data/profile";

const NAME = ["Mian", "Muhammad", "Usman"];

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative lg:min-h-svh">
      <div className="grid-paper pointer-events-none absolute inset-0 [mask-image:radial-gradient(80%_70%_at_65%_40%,#000,transparent)]" aria-hidden="true" />
      <HeroStage />
      <div className="shell pointer-events-none relative z-10 flex flex-col justify-center pb-16 pt-6 lg:min-h-svh lg:pb-24 lg:pt-28">
        <div className="max-w-xl *:pointer-events-auto *:w-fit lg:max-w-[40rem]">
          <h1 id="hero-title" className="display text-[clamp(2.9rem,12.4vw,4.6rem)] leading-[0.93] lg:text-[clamp(3.6rem,min(5.9vw,11.5vh),6.6rem)]">
            {NAME.map((word, i) => (
              <span key={word} className="rise block" style={{ "--d": i * 70 } as React.CSSProperties}>
                {word}{" "}
              </span>
            ))}
          </h1>
          <p className="title rise mt-6 text-xl text-accent sm:text-2xl" style={{ "--d": 220 } as React.CSSProperties}>
            {profile.positioning}
          </p>
          <p className="rise prose-body mt-4 max-w-[34rem] text-base sm:text-lg" style={{ "--d": 290 } as React.CSSProperties}>
            {profile.intro}
          </p>
          {/* The padding keeps these clear of the floating assistant button on phones. */}
          <div className="rise mt-8 flex flex-wrap items-center gap-2.5 max-sm:pr-14" style={{ "--d": 360 } as React.CSSProperties}>
            <Magnetic>
              <a href="#projects" className="btn btn-solid">
                Explore projects <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            </Magnetic>
            <a href="#contact" className="btn btn-line">
              Contact me
            </a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" className="btn btn-line btn-icon">
              <Github className="size-[18px]" aria-hidden="true" />
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in a new tab)" className="btn btn-line btn-icon">
              <Linkedin className="size-[18px]" aria-hidden="true" />
            </a>
          </div>
          <p className="rise mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted" style={{ "--d": 420 } as React.CSSProperties}>
            <span className="flex items-center gap-2">
              <MapPin className="size-4" aria-hidden="true" /> {profile.location}
            </span>
            <Link href="/profile" className="link lg:hidden">
              Explore my 3D profile
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
