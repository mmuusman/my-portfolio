import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import { profile } from "@/data/profile";

const CANDIDATES = ["profile.jpg", "profile.jpeg", "profile.png", "profile.webp"];

/** Looks for public/profile.(jpg|jpeg|png|webp). The primary path is public/profile.jpg. */
function findPhoto(): string | null {
  for (const file of CANDIDATES) {
    if (fs.existsSync(path.join(process.cwd(), "public", file))) return `/${file}`;
  }
  return null;
}

/**
 * Circular hero portrait (square source, 1:1, cropped by `rounded-full`).
 * Fills whatever square box its parent gives it.
 */
export function ProfilePhoto() {
  const photo = findPhoto();
  if (photo) {
    return (
      <Image
        src={photo}
        alt={`Portrait of ${profile.name}`}
        fill
        priority
        sizes="(min-width: 1024px) 360px, 64vw"
        className="rounded-full object-cover"
      />
    );
  }
  return (
    <div className="absolute inset-0 grid place-items-center rounded-full bg-surface-2" role="img" aria-label={`${profile.name} — profile photo placeholder`}>
      <span className="font-mono text-6xl font-semibold tracking-tighter text-accent">{profile.initials}</span>
    </div>
  );
}
