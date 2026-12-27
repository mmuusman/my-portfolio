"use client";

import { IdentityStill } from "@/components/profile/identity-still";
import { Stage } from "@/components/world/stage";
import { contactPoints, identityBase } from "@/lib/identity";

const STATE = { ...identityBase, variant: "signal", zone: "connect" } as const;

/** The portrait with its contact links in orbit. The same links are listed next to it, so this one is left out of the tab order. */
export function IdentitySignal({ className = "" }: { className?: string }) {
  return (
    <Stage scene="identity" formation="identity" state={STATE} still={<IdentityStill />} className={`cursor-grab overflow-clip! ${className}`}>
      {contactPoints.map((point) => (
        <a key={point.id} href={point.href} data-anchor={`c:${point.id}`} className="node-label star-label" tabIndex={-1} aria-hidden="true" draggable={false} {...(point.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {point.name}
        </a>
      ))}
    </Stage>
  );
}
