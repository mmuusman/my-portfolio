import { ArrowUp, Github, Linkedin, Mail } from "lucide-react";
import { navLinks, profile } from "@/data/profile";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden border-t border-border px-5 pb-28 pt-16 sm:px-8 sm:pb-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <p className="text-lg font-semibold tracking-tight">{profile.name}</p>
            <p className="mt-2 text-sm leading-6 text-muted">{profile.title}. Based in {profile.location}.</p>
            <div className="mt-5 flex gap-2">
              <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" className="btn-ghost !min-h-11 !w-11 !px-0"><Github className="h-[18px] w-[18px]" aria-hidden="true" /></a>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in a new tab)" className="btn-ghost !min-h-11 !w-11 !px-0"><Linkedin className="h-[18px] w-[18px]" aria-hidden="true" /></a>
              <a href={`mailto:${profile.email}`} aria-label="Email" className="btn-ghost !min-h-11 !w-11 !px-0"><Mail className="h-[18px] w-[18px]" aria-hidden="true" /></a>
            </div>
          </div>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-12 gap-y-1 text-sm">
              {navLinks.map((link) => (
                <li key={link.id}><a href={link.href} className="block py-2 text-muted transition-colors hover:text-accent">{link.label}</a></li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="serif text-gradient pointer-events-none mt-14 select-none text-center text-[clamp(3rem,13vw,9.5rem)] leading-none opacity-[0.16]" aria-hidden="true">Usman</p>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-sm text-muted sm:flex-row">
          <p>© {year} {profile.name}. All rights reserved.</p>
          <a href="#top" className="inline-flex items-center gap-2 py-2 transition-colors hover:text-accent">
            Back to top <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
