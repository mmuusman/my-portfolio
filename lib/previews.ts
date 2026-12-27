import fs from "node:fs";
import path from "node:path";
import { projects } from "@/data/projects";

/**
 * Real interface captures, found by file name: public/projects/<slug>.(png|jpg|jpeg|webp).
 * A project without one shows its repository structure instead. Nothing is invented.
 * Server only: it reads the file system while pages are prerendered.
 */
export function findPreview(slug: string): string | null {
  for (const ext of ["webp", "png", "jpg", "jpeg"]) {
    if (fs.existsSync(path.join(process.cwd(), "public", "projects", `${slug}.${ext}`))) return `/projects/${slug}.${ext}`;
  }
  return null;
}

export type Previews = Record<string, string | null>;
export const allPreviews = (): Previews => Object.fromEntries(projects.map((project) => [project.slug, findPreview(project.slug)]));
