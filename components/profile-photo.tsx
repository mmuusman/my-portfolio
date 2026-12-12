import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import { profile } from "@/data/profile";

const CANDIDATES = ["profile.jpg", "profile.jpeg", "profile.png", "profile.webp"];

/** Looks for public/profile.(jpg|jpeg|png|webp) at build/request time. */
function findPhoto(): string | null {
  for (const file of CANDIDATES) {
    if (fs.existsSync(path.join(process.cwd(), "public", file))) return `/${file}`;
  }
  return null;
}

/**
 * Hero portrait. Drop your photo at `public/profile.jpg` (4:5 portrait works
 * best) and it replaces the placeholder automatically — no code changes.
 */
export function ProfilePhoto() {
  const photo = findPhoto();

  return (
    <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
      <div className="glow pointer-events-none absolute -inset-10 -z-10" aria-hidden="true" />
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border bg-surface">
        {photo ? (
          <Image
            src={photo}
            alt={`Portrait of ${profile.name}`}
            fill
            priority
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 384px, 90vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center" role="img" aria-label={`${profile.name} — profile photo placeholder`}>
            <div className="bg-grid absolute inset-0 opacity-70" aria-hidden="true" />
            <div className="relative text-center">
              <span className="font-mono text-7xl font-semibold tracking-tighter text-accent/90 sm:text-8xl">{profile.initials}</span>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.28em] text-muted">Full Stack · AI</p>
            </div>
          </div>
        )}
        {/* corner marks */}
        <span className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-accent/60" aria-hidden="true" />
        <span className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-accent/60" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-accent/60" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-accent/60" aria-hidden="true" />
      </div>
      <div className="absolute -bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-lg border border-border bg-background/90 px-4 py-3 backdrop-blur-sm sm:left-6 sm:right-6">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{profile.name}</p>
          <p className="truncate font-mono text-[11px] text-muted">{profile.location}</p>
        </div>
        <span className="h-2 w-2 shrink-0 rounded-full bg-accent pulse-dot" aria-hidden="true" />
      </div>
    </div>
  );
}
