"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { Stage } from "@/components/world/stage";
import { SectionLink } from "@/components/site/section-link";
import { profile } from "@/data/profile";

/** The name as a sculpture. Taking it apart sends its letters and the particle field across the screen. */
export function Finale() {
  const [scattered, setScattered] = useState(false);
  return (
    <section aria-label="Closing" className="defer overflow-hidden pb-14 pt-8">
      <Stage
        scene="finale"
        formation="name"
        state={{ scattered }}
        className="h-[70vw] max-h-[34rem] sm:h-[44vw] lg:h-[30rem]"
        still={
          <p className="display absolute inset-0 grid place-content-center px-5 text-center text-[clamp(3rem,11.5vw,10rem)] leading-[0.9] text-line-strong" aria-hidden="true">
            {profile.name}
          </p>
        }
      />
      <div className="shell flex flex-wrap items-center justify-center gap-3 text-center">
        <SectionLink id="contact" className="btn btn-solid">
          Start a conversation
        </SectionLink>
        <button type="button" className="btn btn-line" aria-pressed={scattered} onClick={() => setScattered(!scattered)}>
          <Sparkles className="size-4" aria-hidden="true" /> {scattered ? "Put it back together" : "Take it apart"}
        </button>
      </div>
    </section>
  );
}
