import { Github, Linkedin, Mail } from "lucide-react";
import { profile } from "@/data/profile";

export function Footer() {
  return (
    <footer className="border-t border-border px-5 py-10 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium text-foreground">{profile.name}</p>
          <p className="mt-1">{profile.title}</p>
        </div>
        <ul className="flex items-center gap-5">
          <li>
            <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 py-2 transition-colors hover:text-accent">
              <Mail className="h-4 w-4" aria-hidden="true" /> Email
            </a>
          </li>
          <li>
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 py-2 transition-colors hover:text-accent">
              <Github className="h-4 w-4" aria-hidden="true" /> GitHub
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 py-2 transition-colors hover:text-accent">
              <Linkedin className="h-4 w-4" aria-hidden="true" /> LinkedIn
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        </ul>
        <p>© {new Date().getFullYear()} {profile.name}</p>
      </div>
    </footer>
  );
}
