import type { MetadataRoute } from "next";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number) => ({ url: `${profile.siteUrl}${path}`, changeFrequency: "monthly" as const, priority });
  return [page("", 1), page("/profile", 0.9), page("/projects", 0.9), ...projects.flatMap((project) => [page(`/projects/${project.slug}`, 0.8), page(`/projects/${project.slug}/studio`, 0.7)]), page("/lab", 0.8), page("/about", 0.7), page("/experience", 0.7), page("/contact", 0.6)];
}
