import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { studios } from "@/data/studios";
import type { AnswerLink } from "./contract";

/**
 * Every place an answer may point to. The model picks ids from this list and
 * the server looks them up, so it can never supply an address of its own.
 */
export const answerLinks: ReadonlyMap<string, AnswerLink> = new Map<string, AnswerLink>([
  ["profile", { label: "Explore the 3D profile", href: "/profile" }],
  ["about", { label: "About Usman", href: "/about" }],
  ["skills", { label: "Explore the skills", href: "/#skills" }],
  ["architecture", { label: "See the architectures", href: "/#architecture" }],
  ["projects", { label: "All projects", href: "/projects" }],
  ["lab", { label: "Engineering lab", href: "/lab" }],
  ["lab-network", { label: "Train the network", href: "/lab#network" }],
  ["lab-search", { label: "Try the 8-puzzle", href: "/lab#algorithms" }],
  ["lab-request", { label: "Send a test request", href: "/lab#request" }],
  ["lab-builder", { label: "Build an architecture", href: "/lab#builder" }],
  ["experience", { label: "Experience and résumé", href: "/experience" }],
  ["contact", { label: "Contact form", href: "/contact" }],
  ["email", { label: "Email Usman", href: `mailto:${profile.email}` }],
  ["github", { label: "GitHub", href: profile.github }],
  ["linkedin", { label: "LinkedIn", href: profile.linkedin }],
  ...projects.flatMap((project): [string, AnswerLink][] => [
    [`project-${project.slug}`, { label: project.title, href: `/projects/${project.slug}` }],
    [`studio-${project.slug}`, { label: `Open the ${studios.find((studio) => studio.slug === project.slug)!.title}`, href: `/projects/${project.slug}/studio` }],
    [`repo-${project.slug}`, { label: `${project.short}: source`, href: project.repo }],
    ...(project.demo ? [[`live-${project.slug}`, { label: `${project.short}: live site`, href: project.demo }] as [string, AnswerLink]] : []),
  ]),
]);

export const MAX_LINKS = 3;

/** Looks ids up in the allowlist. Anything unknown is dropped. */
export function resolveLinks(ids: unknown): AnswerLink[] {
  if (!Array.isArray(ids)) return [];
  return [...new Set(ids)].flatMap((id) => (typeof id === "string" && answerLinks.has(id) ? [answerLinks.get(id)!] : [])).slice(0, MAX_LINKS);
}

const ALLOWED_URLS = [...answerLinks.values()].map((link) => link.href).filter((href) => href.startsWith("https://"));

/** Removes web addresses that are not on the allowlist from an answer's text. */
export const stripUnknownUrls = (text: string) =>
  text.replace(/\b(?:https?:\/\/|www\.)[^\s)>\]]+/gi, (url) => (ALLOWED_URLS.some((allowed) => url.replace(/[.,;:!?]+$/, "").replace(/\/$/, "") === allowed.replace(/\/$/, "")) ? url : "(link removed)"));
