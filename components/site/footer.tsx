import { Github, Linkedin, Mail } from "lucide-react";
import Link from "next/link";
import { Mark } from "@/components/brand/mark";
import { SectionLink } from "@/components/site/section-link";
import { navLinks, profile } from "@/data/profile";

export function Footer() {
  return (
    <footer className="no-print border-t border-line bg-background/80 pb-28 pt-12 sm:pb-12">
      <div className="shell grid gap-10 md:grid-cols-[1fr_auto]">
        <div>
          <p className="flex items-center gap-3">
            <Mark className="size-8" />
            <span className="title text-lg">{profile.name}</span>
          </p>
          <p className="mt-3 max-w-sm leading-7 text-muted">
            {profile.positioning}. Based in {profile.location}.
          </p>
          <div className="mt-5 flex gap-2">
            <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" className="btn btn-line btn-icon">
              <Github className="size-[18px]" aria-hidden="true" />
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in a new tab)" className="btn btn-line btn-icon">
              <Linkedin className="size-[18px]" aria-hidden="true" />
            </a>
            <a href={`mailto:${profile.email}`} aria-label="Email" className="btn btn-line btn-icon">
              <Mail className="size-[18px]" aria-hidden="true" />
            </a>
          </div>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-14">
            {navLinks.map((link) => (
              <li key={link.id}>
                {link.page.startsWith("/#") ? (
                  <SectionLink id={link.id} className="block py-2 text-muted hover:text-accent">
                    {link.label}
                  </SectionLink>
                ) : (
                  <Link href={link.page} className="block py-2 text-muted hover:text-accent">
                    {link.label}
                  </Link>
                )}
              </li>
            ))}
            <li>
              <Link href="/profile" className="block py-2 text-muted hover:text-accent">
                3D profile
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="shell mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-muted">
        <p>
          © {new Date().getFullYear()} {profile.name}. Built with Next.js and Three.js.{" "}
          <a href={`${profile.github}/my-portfolio`} target="_blank" rel="noopener noreferrer" className="link">
            Source on GitHub<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
        <a href="#main" className="link sm:hidden">
          Back to top
        </a>
      </div>
    </footer>
  );
}
