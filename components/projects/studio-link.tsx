"use client";

import { MonitorPlay } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { projectBySlug } from "@/data/projects";
import { prefersReducedMotion } from "@/lib/settings";
import { createStore } from "@/lib/store";
import { world } from "@/lib/world-store";

/** The project whose gate is being flown through, if any. The gate, the title over it and the page all follow this. */
export const studioEntry = createStore<{ entering: string | null }>({ entering: null });

const studioPath = (slug: string) => `/projects/${slug}/studio`;
const FLIGHT_MS = 1000;

/** The flight needs a gate on screen that is really being drawn. Otherwise the link is just a link. */
function gateInView() {
  if (world.get().status !== "live" || prefersReducedMotion() || document.querySelector("dialog[open]")) return false;
  return [...document.querySelectorAll<HTMLElement>('[data-stage="portals"][data-live]')].some((stage) => {
    const { top, bottom } = stage.getBoundingClientRect();
    return bottom > 120 && top < window.innerHeight - 120;
  });
}

export function enterStudio(slug: string, push: (href: string) => void) {
  if (window.location.pathname === studioPath(slug)) return;
  if (gateInView()) studioEntry.set({ entering: slug });
  else push(studioPath(slug));
}

export function StudioLink({ slug, className }: { slug: string; className: string }) {
  const router = useRouter();
  const pathname = usePathname();
  if (pathname === studioPath(slug)) return <p className="flex min-h-11 items-center gap-2 pr-3 text-accent">You are in this studio</p>;
  return (
    <Link
      href={studioPath(slug)}
      className={className}
      onClick={(event) => {
        // New-tab clicks keep their normal meaning.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        enterStudio(slug, router.push);
      }}
    >
      <MonitorPlay className="size-4" aria-hidden="true" /> Enter the studio
      <span className="sr-only"> for {projectBySlug(slug)!.title}</span>
    </Link>
  );
}

/** Names the project while its gate fills the window, then opens the studio. Escape stays on the page. */
export function StudioEntry() {
  const { entering } = studioEntry.useStore();
  const router = useRouter();
  const pathname = usePathname();
  const project = entering ? projectBySlug(entering) : undefined;

  useEffect(() => {
    if (!entering) return;
    const root = document.documentElement;
    root.dataset.entering = "true";
    router.prefetch(studioPath(entering));
    const leave = () => studioEntry.set({ entering: null });
    const go = window.setTimeout(() => router.push(studioPath(entering)), FLIGHT_MS);
    // If the studio cannot be reached, give the page back.
    const giveUp = window.setTimeout(leave, 9000);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") leave();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(go);
      window.clearTimeout(giveUp);
      window.removeEventListener("keydown", onKey);
      delete root.dataset.entering;
    };
  }, [entering, router]);

  useEffect(() => studioEntry.set({ entering: null }), [pathname]);

  return (
    <div role="status">
      {project ? (
        <div className="studio-entry pointer-events-none fixed inset-x-0 bottom-0 z-[45] px-5 pb-[12vh] pt-24 text-center">
          <p className="text-accent">Opening the studio</p>
          <p className="display mt-2 text-[clamp(1.9rem,5.4vw,4rem)] leading-tight">{project.title}</p>
          <p className="mt-3 text-muted">{project.tags.slice(0, 5).join(", ")}</p>
        </div>
      ) : null}
    </div>
  );
}
