/**
 * Skill groups shown in the constellation. Add or remove items freely.
 * Only skills backed by the project or verified information are listed.
 *
 * `note` explains what the technology does in a product, in plain language.
 * `projects` lists project slugs whose repository demonstrates it; leave it out
 * when no public repository shows it. Never add proficiency percentages.
 */
export type Skill = { name: string; note: string; projects?: string[] };
export type SkillGroup = {
  id: "frontend" | "backend" | "databases" | "ai" | "mobile" | "tools";
  title: string;
  description: string;
  skills: Skill[];
};

export const skillUniverse: SkillGroup[] = [
  {
    id: "frontend",
    title: "Frontend",
    description: "Responsive, accessible interfaces",
    skills: [
      { name: "React.js", note: "Builds interfaces from components that re-render when their state changes.", projects: ["rovado", "my-portfolio"] },
      { name: "Next.js", note: "Adds routing, server rendering and API routes around React.", projects: ["my-portfolio"] },
      { name: "JavaScript", note: "The language of the browser, and of the Rovado frontend and backend.", projects: ["rovado", "frontend-portfolio"] },
      { name: "TypeScript", note: "JavaScript with types, so whole classes of mistakes fail before release.", projects: ["my-portfolio"] },
      { name: "HTML5", note: "Semantic structure that browsers, search engines and screen readers share.", projects: ["frontend-portfolio"] },
      { name: "CSS3", note: "Layout, type and motion, including flexible layouts written by hand.", projects: ["frontend-portfolio"] },
      { name: "Tailwind CSS", note: "Utility classes backed by one set of design tokens.", projects: ["my-portfolio", "rovado"] },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    description: "APIs and application logic",
    skills: [
      { name: "Node.js", note: "Runs JavaScript on the server. Rovado uses it with Express.", projects: ["rovado", "my-portfolio"] },
      { name: "REST APIs", note: "Resources over HTTP: predictable URLs, methods and status codes.", projects: ["rovado", "my-portfolio"] },
      { name: "API Integration", note: "Connecting outside services while keeping their keys on the server.", projects: ["rovado", "my-portfolio"] },
      { name: "Authentication", note: "Proving who is calling before any protected work starts.", projects: ["rovado"] },
    ],
  },
  {
    id: "databases",
    title: "Databases",
    description: "Data storage and schema design",
    skills: [
      { name: "Supabase", note: "Hosted Postgres with auth and row level security, used for Rovado's orders.", projects: ["rovado"] },
      { name: "MySQL", note: "Relational tables, joins and constraints for structured data." },
      { name: "Firebase", note: "Managed backend services for web and mobile apps." },
    ],
  },
  {
    id: "ai",
    title: "AI",
    description: "Practical AI-powered features",
    skills: [
      { name: "Generative AI", note: "Models that write text or code from a prompt, used where that helps the user.", projects: ["rovado", "my-portfolio"] },
      { name: "LLM API Integration", note: "Calling a language model from a server route with limits and fallbacks.", projects: ["rovado", "my-portfolio"] },
      { name: "Retrieval-Augmented Generation (RAG)", note: "Fetch relevant records first, then let the model answer from them.", projects: ["rovado"] },
      { name: "AI Application Development", note: "Turning a model call into a feature with input checks and clear failure states.", projects: ["rovado", "my-portfolio"] },
    ],
  },
  {
    id: "mobile",
    title: "Mobile",
    description: "Cross-platform applications",
    skills: [
      { name: "Flutter", note: "One Dart codebase that compiles to iOS and Android." },
      { name: "React Native", note: "React components that render native mobile views." },
    ],
  },
  {
    id: "tools",
    title: "Tools",
    description: "Everyday development workflow",
    skills: [
      { name: "Git", note: "Version history, branches and safe experiments.", projects: ["rovado", "my-portfolio", "frontend-portfolio", "ai-labs-python"] },
      { name: "GitHub", note: "Hosts every repository shown on this site.", projects: ["rovado", "my-portfolio", "frontend-portfolio", "ai-labs-python"] },
      { name: "Vercel", note: "Builds and hosts the live Rovado demo and this portfolio.", projects: ["rovado", "my-portfolio"] },
      { name: "Figma", note: "Interface design, and the source for figma-to-code practice.", projects: ["frontend-portfolio"] },
      { name: "Visual Studio Code", note: "Primary code editor." },
      { name: "Cursor", note: "AI-assisted editor used while building this portfolio.", projects: ["my-portfolio"] },
      { name: "Replit", note: "Browser workspace for quick prototypes." },
      { name: "v0.dev", note: "Generates interface drafts to refine by hand." },
    ],
  },
];

/** Flat view used by the AI assistant and the résumé page. */
export const skillGroups = skillUniverse.map((group) => ({
  title: group.title,
  description: group.description,
  items: group.skills.map((skill) => skill.name),
}));

/** Technologies used together in a repository. Drawn as cross-links between constellations. */
export const skillLinks: [string, string][] = [
  ["React.js", "Node.js"],
  ["React.js", "Supabase"],
  ["Next.js", "Vercel"],
  ["Next.js", "LLM API Integration"],
  ["Node.js", "Supabase"],
  ["Node.js", "LLM API Integration"],
  ["Authentication", "Supabase"],
  ["Supabase", "Retrieval-Augmented Generation (RAG)"],
  ["HTML5", "Figma"],
];
