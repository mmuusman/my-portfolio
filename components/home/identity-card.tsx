"use client";

import { Github, Linkedin, Mail, RotateCw } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Mark } from "@/components/brand/mark";
import { Tilt } from "@/components/ui/tilt";
import { education } from "@/data/experience";
import { profile } from "@/data/profile";
import { skillUniverse } from "@/data/skills";

const face = "absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface [backface-visibility:hidden]";

/** An identity card that tilts with the pointer and turns over to show the details. */
export function IdentityCard() {
  const [flipped, setFlipped] = useState(false);
  const study = education[0];
  return (
    <div className="mx-auto w-full max-w-[22rem] lg:sticky lg:top-28 lg:ml-auto lg:mr-0">
      <Tilt max={9} className="aspect-[5/7.4]">
        <div className="relative h-full w-full transition-transform duration-700 ease-out-expo [transform-style:preserve-3d]" style={{ transform: flipped ? "rotateY(180deg)" : undefined }}>
          <div className={face} aria-hidden={flipped} inert={flipped}>
            <div className="grid-paper relative m-3 grid flex-1 place-items-center overflow-hidden rounded-xl bg-surface-2">
              <svg viewBox="0 0 200 200" fill="none" className="absolute w-[94%]" aria-hidden="true">
                <circle cx="100" cy="100" r="96" stroke="var(--accent)" strokeWidth="5" strokeDasharray="0.8 4.227" opacity="0.7" />
                <path d="M100 11 A89 89 0 0 1 189 100 M100 189 A89 89 0 0 1 11 100" stroke="var(--violet)" strokeWidth="1.5" />
              </svg>
              <div className="relative aspect-square w-[80%] overflow-hidden rounded-full ring-2 ring-accent/70">
                <Image src="/profile.jpg" alt={`Portrait of ${profile.name}`} fill sizes="18rem" className="scale-[1.04] object-cover" />
              </div>
              <div className="card-film absolute inset-0" aria-hidden="true" />
            </div>
            <div className="flex items-end gap-4 px-5 pb-5 pt-2">
              <div className="min-w-0 flex-1">
                <p className="title text-xl">{profile.name}</p>
                <p className="mt-1 text-sm text-muted">{profile.title.replace(" | ", ", ")}</p>
              </div>
              <Mark className="size-10 shrink-0" />
            </div>
          </div>
          <div className={`${face} p-6 [transform:rotateY(180deg)]`} aria-hidden={!flipped} inert={!flipped}>
            <dl className="space-y-4 text-sm">
              {[
                ["Based in", profile.location],
                ["Studying", `${study.credential}, ${study.school}, ${study.period}`],
                ["Works across", skillUniverse.map((group) => group.title).join(", ")],
              ].map(([term, value]) => (
                <div key={term}>
                  <dt className="text-muted">{term}</dt>
                  <dd className="mt-0.5 font-medium leading-6">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto flex flex-col gap-1 border-t border-line pt-4 text-sm">
              <a className="flex min-h-10 items-center gap-3 hover:text-accent" href={profile.github} target="_blank" rel="noopener noreferrer">
                <Github className="size-4" aria-hidden="true" /> GitHub <span className="sr-only">(opens in a new tab)</span>
              </a>
              <a className="flex min-h-10 items-center gap-3 hover:text-accent" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                <Linkedin className="size-4" aria-hidden="true" /> LinkedIn <span className="sr-only">(opens in a new tab)</span>
              </a>
              <a className="flex min-h-10 items-center gap-3 hover:text-accent" href={`mailto:${profile.email}`}>
                <Mail className="size-4 shrink-0" aria-hidden="true" /> <span className="min-w-0 [overflow-wrap:anywhere]">{profile.email}</span>
              </a>
            </div>
          </div>
        </div>
      </Tilt>
      <button type="button" className="btn btn-line btn-small mx-auto mt-5 flex" aria-pressed={flipped} onClick={() => setFlipped(!flipped)}>
        <RotateCw className="size-4" aria-hidden="true" /> Turn the card over
      </button>
    </div>
  );
}
