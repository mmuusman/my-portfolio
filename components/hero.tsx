import { ArrowRight, Github, Linkedin, Mail } from "lucide-react";
import { profile } from "@/data/profile";
import { ProfilePhoto } from "@/components/profile-photo";

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden px-5 pb-24 pt-28 sm:px-8 sm:pb-28 sm:pt-36">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.15fr_.85fr] lg:gap-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            {profile.location}
          </p>
          <h1 className="mt-6 text-balance text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            {profile.name}
          </h1>
          <p className="mt-4 text-xl font-medium text-accent sm:text-2xl">{profile.title}</p>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-8 text-muted">{profile.intro}</p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-strong"
            >
              View Projects <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent/60 hover:text-accent"
            >
              Contact Me <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <ul className="mt-9 flex items-center gap-3">
            <li>
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile (opens in a new tab)"
                className="grid h-10 w-10 place-items-center rounded-md border border-border text-muted transition-colors hover:border-accent/60 hover:text-accent"
              >
                <Github className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile (opens in a new tab)"
                className="grid h-10 w-10 place-items-center rounded-md border border-border text-muted transition-colors hover:border-accent/60 hover:text-accent"
              >
                <Linkedin className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
            </li>
            <li className="ml-2 hidden font-mono text-xs text-muted sm:block">React · Next.js · Node.js · LLM APIs</li>
          </ul>
        </div>

        <div className="pb-6">
          <ProfilePhoto />
        </div>
      </div>
    </section>
  );
}
