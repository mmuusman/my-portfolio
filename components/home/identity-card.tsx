"use client";

import { ArrowRight, Github, Linkedin, Mail, RotateCw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Mark } from "@/components/brand/mark";
import { IdentityStill } from "@/components/profile/identity-still";
import { Stage } from "@/components/world/stage";
import { education } from "@/data/experience";
import { profile } from "@/data/profile";
import { skillUniverse } from "@/data/skills";
import { identityBase } from "@/lib/identity";

/** The identity sculpture at card size. It follows the pointer, turns when dragged, and has the details on its back. */
export function IdentityCard() {
  const [turned, setTurned] = useState(false);
  const study = education[0];
  return (
    <div className="mx-auto w-full max-w-[27rem] lg:sticky lg:top-20 lg:ml-auto lg:mr-0">
      <Stage scene="identity" formation="identity" state={{ ...identityBase, view: turned ? "back" : "front" }} still={<IdentityStill />} className="h-[min(30rem,112vw)] cursor-grab" />
      <div className="mt-3 flex items-end gap-4">
        <div className="min-w-0 flex-1">
          <p className="title text-xl">{profile.name}</p>
          <p className="mt-1 text-sm text-muted">{profile.title.replace(" | ", ", ")}</p>
        </div>
        <Mark className="size-10 shrink-0" />
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/profile" className="btn btn-solid">
          Explore my 3D profile <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <button type="button" className="btn btn-line" aria-expanded={turned} aria-controls="identity-details" onClick={() => setTurned(!turned)}>
          <RotateCw className="size-4" aria-hidden="true" /> {turned ? "Turn it back" : "Turn it over"}
        </button>
      </div>
      <div id="identity-details" hidden={!turned} className="mt-5 border-t border-line pt-5 text-sm">
        <dl className="space-y-3">
          {[
            ["Based in", profile.location],
            ["Studying", `${study.credential}, ${study.school}, ${study.period}`],
            ["Works across", skillUniverse.map((group) => group.title).join(", ")],
          ].map(([term, value]) => (
            <div key={term} className="grid grid-cols-[6.5rem_1fr] gap-3">
              <dt className="text-muted">{term}</dt>
              <dd className="font-medium leading-6">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
          <a className="flex min-h-10 items-center gap-2 hover:text-accent" href={profile.github} target="_blank" rel="noopener noreferrer">
            <Github className="size-4" aria-hidden="true" /> GitHub <span className="sr-only">(opens in a new tab)</span>
          </a>
          <a className="flex min-h-10 items-center gap-2 hover:text-accent" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            <Linkedin className="size-4" aria-hidden="true" /> LinkedIn <span className="sr-only">(opens in a new tab)</span>
          </a>
          <a className="flex min-h-10 items-center gap-2 hover:text-accent" href={`mailto:${profile.email}`}>
            <Mail className="size-4 shrink-0" aria-hidden="true" /> <span className="min-w-0 [overflow-wrap:anywhere]">{profile.email}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
