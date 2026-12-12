/**
 * Skill groups shown in the Skills section. Add or remove items freely.
 * Only skills backed by the project or verified information are listed.
 */
export const skillGroups = [
  {
    title: "Frontend",
    description: "Responsive, accessible interfaces",
    items: ["React.js", "Next.js", "JavaScript", "TypeScript", "HTML5", "CSS3", "Tailwind CSS"],
  },
  {
    title: "Backend",
    description: "APIs and application logic",
    items: ["Node.js", "REST APIs", "API Integration", "Authentication"],
  },
  {
    title: "Databases",
    description: "Data storage and schema design",
    items: ["Supabase", "MySQL", "Firebase"],
  },
  {
    title: "AI",
    description: "Practical AI-powered features",
    items: ["Generative AI", "LLM API Integration", "Retrieval-Augmented Generation (RAG)", "AI Application Development"],
  },
  {
    title: "Mobile",
    description: "Cross-platform applications",
    items: ["Flutter", "React Native"],
  },
  {
    title: "Tools",
    description: "Everyday development workflow",
    items: ["Git", "GitHub", "Vercel", "Figma", "Visual Studio Code", "Cursor", "Replit", "v0.dev"],
  },
] as const;
