"use client";

import Image from "next/image";
import { studioEntry } from "@/components/projects/studio-link";
import { Stage } from "@/components/world/stage";

/** The project's gate, standing on its own beside the title. */
export function ProjectGate({ slug, image }: { slug: string; image: string | null }) {
  const { entering } = studioEntry.useStore();
  return (
    <Stage
      scene="portals"
      formation="vortex"
      state={{ items: [{ slug, image }], active: 0, solo: true, entering: entering === slug }}
      className="h-[20rem] cursor-grab sm:h-[26rem] lg:h-[32rem]"
      still={
        image ? (
          <div className="absolute inset-x-[4%] inset-y-[12%] overflow-hidden rounded-xl border border-line-strong">
            <Image src={image} alt="" fill sizes="(min-width: 1024px) 560px, 92vw" className="object-cover object-top" />
          </div>
        ) : null
      }
    />
  );
}
