"use client";

import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from "lucide-react";
import { useState } from "react";
import { profile } from "@/data/profile";

const row = "flex min-h-14 items-center gap-4 border-b border-line";

export function ContactLinks() {
  const [copied, setCopied] = useState(false);
  return (
    <ul className="border-t border-line">
      <li className={row}>
        <Mail className="size-5 shrink-0 text-accent" aria-hidden="true" />
        <a href={`mailto:${profile.email}`} className="min-w-0 flex-1 font-medium [overflow-wrap:anywhere] hover:text-accent">
          {profile.email}
        </a>
        <button
          type="button"
          className="btn btn-line btn-small btn-icon"
          aria-label="Copy email address"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(profile.email);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            } catch {
              /* no clipboard access: the address itself can still be selected */
            }
          }}
        >
          {copied ? <Check className="size-4 text-good" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        </button>
        <span className="sr-only" role="status">
          {copied ? "Email address copied" : ""}
        </span>
      </li>
      {[
        { name: "LinkedIn", href: profile.linkedin, Icon: Linkedin },
        { name: "GitHub", href: profile.github, Icon: Github },
      ].map(({ name, href, Icon }) => (
        <li key={name}>
          <a href={href} target="_blank" rel="noopener noreferrer" className={`${row} group font-medium hover:text-accent`}>
            <Icon className="size-5 text-accent" aria-hidden="true" />
            <span className="flex-1">{name}</span>
            <ArrowUpRight className="mr-3 size-4 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
