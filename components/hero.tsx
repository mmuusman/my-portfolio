import { ArrowRight, Github, Linkedin, MapPin } from "lucide-react";
import { Magnetic } from "@/components/ui/magnetic";
import { HeroVisual } from "@/components/hero-visual";
import { ProfilePhoto } from "@/components/profile-photo";
import { RoleRotator } from "@/components/role-rotator";
import { HeroParallax } from "@/components/hero-parallax";
import { profile } from "@/data/profile";

export function Hero() {
  return (
    <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden px-5 pb-24 pt-28 sm:px-8 lg:pt-24" aria-labelledby="hero-title">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />

      <HeroParallax>
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-6">
          <div className="order-2 lg:order-1">
            <p className="rise eyebrow inline-flex items-center gap-2 rounded-full border border-border bg-[var(--subtle-bg)] px-3.5 py-1.5 backdrop-blur" style={{ "--d": 0 } as React.CSSProperties}>
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inset-0 rounded-full bg-accent [animation:pulse-ring_2s_ease-out_infinite]" />
                <span className="relative h-2 w-2 rounded-full bg-accent" />
              </span>
              <MapPin className="h-3 w-3" aria-hidden="true" /> {profile.location}
            </p>

            <h1 id="hero-title" className="mt-6 text-[clamp(2.5rem,7.2vw,4.9rem)] font-semibold leading-[0.98] tracking-[-0.035em]">
              <span className="mask-line" style={{ "--d": 80 } as React.CSSProperties}>
                <span>Mian Muhammad</span>
              </span>
              <span className="mask-line" style={{ "--d": 200 } as React.CSSProperties}>
                <span className="serif text-gradient pr-2 text-[1.08em] font-normal tracking-[-0.02em]">Usman</span>
              </span>
            </h1>

            <p className="rise mt-5 font-mono text-sm tracking-wide text-accent-strong sm:text-base" style={{ "--d": 380 } as React.CSSProperties}>
              {profile.title}
            </p>

            <div className="rise mt-7" style={{ "--d": 480 } as React.CSSProperties}>
              <RoleRotator />
              <p className="mt-4 max-w-xl text-pretty text-base leading-8 text-muted sm:text-lg">{profile.intro}</p>
            </div>

            <div className="rise mt-9 flex flex-wrap items-center gap-3" style={{ "--d": 600 } as React.CSSProperties}>
              <Magnetic>
                <a href="#projects" className="btn-primary">
                  View Projects <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Magnetic>
              <Magnetic>
                <a href="#contact" className="btn-ghost">Let&apos;s Connect</a>
              </Magnetic>
              <span className="mx-1 hidden h-6 w-px bg-border sm:block" aria-hidden="true" />
              <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile (opens in a new tab)" className="btn-ghost !min-h-12 !w-12 !px-0">
                <Github className="h-5 w-5" aria-hidden="true" />
              </a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile (opens in a new tab)" className="btn-ghost !min-h-12 !w-12 !px-0">
                <Linkedin className="h-5 w-5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="rise order-1 lg:order-2" style={{ "--d": 250 } as React.CSSProperties}>
            <HeroVisual>
              <ProfilePhoto />
            </HeroVisual>
          </div>
        </div>
      </HeroParallax>

      <a href="#about" className="rise absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-muted transition-colors hover:text-accent sm:flex" style={{ "--d": 1000 } as React.CSSProperties}>
        Scroll
        <span className="relative flex h-9 w-5 justify-center rounded-full border border-border pt-1.5" aria-hidden="true">
          <span className="h-1.5 w-1 rounded-full bg-accent [animation:scroll-cue_1.8s_ease-in-out_infinite]" />
        </span>
      </a>
    </section>
  );
}
