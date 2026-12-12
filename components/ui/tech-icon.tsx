import { Bot, Brain, Code2, Cpu, Network, Plug, Search, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";
import { techIcons } from "@/data/tech-icons";

/** Maps display names to the glyph keys in data/tech-icons.ts. Missing ones fall back to a generic icon. */
const aliases: Record<string, string> = {
  "react.js": "react",
  "react native": "react",
  "next.js": "next",
  javascript: "javascript",
  typescript: "typescript",
  html5: "html5",
  css3: "css",
  "tailwind css": "tailwind",
  "node.js": "node",
  supabase: "supabase",
  mysql: "mysql",
  firebase: "firebase",
  flutter: "flutter",
  git: "git",
  github: "github",
  vercel: "vercel",
  figma: "figma",
  cursor: "cursor",
  replit: "replit",
  "v0.dev": "v0",
  vite: "vite",
  python: "python",
  "jupyter notebook": "jupyter",
};

/** Concepts that have no brand logo get a meaningful line icon instead. */
const conceptIcons: Record<string, LucideIcon> = {
  "rest apis": Network,
  "api integration": Plug,
  authentication: ShieldCheck,
  "generative ai": Sparkles,
  "llm api integration": Bot,
  "retrieval-augmented generation (rag)": Search,
  "ai application development": Cpu,
  "visual studio code": Code2,
  "llm apis": Brain,
};

export function TechIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  const key = aliases[name.toLowerCase()];
  const path = key ? techIcons[key] : undefined;
  if (!path) {
    const Concept = conceptIcons[name.toLowerCase()] ?? Code2;
    return <Concept className={className} strokeWidth={1.6} aria-hidden="true" />;
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" focusable="false">
      <path d={path} />
    </svg>
  );
}
