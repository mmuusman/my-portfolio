export type LivePreviewConfig =
  | {
      kind: "iframe";
      url: string;
      label: string;
    }
  | {
      kind: "ai-lab";
      label: string;
    };

export type Project = {
  slug: string;
  title: string;
  description: string;
  /** Only technologies supported by the repository or its public page. */
  tags: string[];
  repo: string;
  /** External deployed URL (optional). */
  demo?: string;
  /** Inline live preview rendered inside the project card preview frame. */
  livePreview: LivePreviewConfig;
  featured?: boolean;
  /** Short, verifiable facts shown in the detail dialog. */
  highlights: string[];
  /** Top-level entries of the repository, read from its public GitHub page. */
  files: { name: string; dir?: boolean }[];
};

/**
 * Project details were read from each repository's public GitHub page
 * (description, files, README) on 12 December 2026. Stars and forks are all 0,
 * so they are intentionally not displayed.
 *
 * To add a project: append an object below. Cards render automatically.
 */
export const projects: Project[] = [
  {
    slug: "rovado",
    title: "Rovado — Tech Marketplace",
    description:
      "An e-commerce tech store. The repository is organised into a frontend, a backend and Supabase database migrations, and is configured for deployment on Vercel.",
    tags: ["JavaScript", "React", "Vite", "Supabase", "Vercel"],
    repo: "https://github.com/mmuusman/rovado-ecommerce-",
    demo: "https://rovado.vercel.app/",
    livePreview: {
      kind: "iframe",
      url: "https://rovado.vercel.app/",
      label: "rovado.vercel.app",
    },
    featured: true,
    highlights: [
      "Frontend and backend live in separate folders of one repository.",
      "Database changes are tracked as Supabase migrations.",
      "Includes a vercel.json and is deployed on Vercel.",
      "Live demo is online and playable inline.",
    ],
    files: [
      { name: "backend", dir: true },
      { name: "frontend", dir: true },
      { name: "scripts", dir: true },
      { name: "supabase/migrations", dir: true },
      { name: "vercel.json" },
      { name: "package.json" },
      { name: "README.md" },
    ],
  },
  {
    slug: "my-portfolio",
    title: "Developer Portfolio",
    description:
      "This website: a Next.js and Tailwind CSS portfolio with a working contact form and an AI chat assistant.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS"],
    repo: "https://github.com/mmuusman/my-portfolio",
    demo: "https://mian-usman-portfolio.vercel.app/",
    livePreview: {
      kind: "iframe",
      url: "https://mian-usman-portfolio.vercel.app/",
      label: "mian-usman-portfolio.vercel.app",
    },
    highlights: [
      "Built with Next.js, TypeScript and Tailwind CSS.",
      "Contact form that delivers messages through Formspree.",
      "AI chat assistant served by a server-side API route.",
      "Content is driven from a small set of data files.",
    ],
    files: [
      { name: "app", dir: true },
      { name: "components", dir: true },
      { name: "data", dir: true },
      { name: "public", dir: true },
      { name: "package.json" },
      { name: "README.md" },
    ],
  },
  {
    slug: "frontend-portfolio",
    title: "Frontend Portfolio",
    description:
      "A responsive portfolio written from scratch in plain HTML5, CSS3 and JavaScript, with form handling, a header that changes on scroll and scroll-based section highlighting.",
    tags: ["HTML5", "CSS3", "JavaScript"],
    repo: "https://github.com/mmuusman/frontend-portfolio",
    livePreview: {
      kind: "iframe",
      url: "/previews/frontend-portfolio/index.html",
      label: "frontend-portfolio",
    },
    highlights: [
      "Plain HTML, CSS and JavaScript with no frameworks.",
      "Form submission handling.",
      "Header background changes as you scroll.",
      "Scroll-based section highlighting; MIT licensed.",
    ],
    files: [
      { name: "img", dir: true },
      { name: "index.html" },
      { name: "style.css" },
      { name: "script.js" },
      { name: "LICENSE" },
      { name: "README.md" },
    ],
  },
  {
    slug: "ai-labs-python",
    title: "AI Labs in Python",
    description:
      "Artificial Intelligence lab work in Python notebooks, covering problem formulation with the 8-puzzle problem, a vacuum world simulation and Python programming exercises.",
    tags: ["Python", "Jupyter Notebook"],
    repo: "https://github.com/mmuusman/ai-labs-python",
    livePreview: {
      kind: "ai-lab",
      label: "ai-labs-python (interactive)",
    },
    highlights: [
      "Problem formulation with the 8-puzzle problem.",
      "A vacuum world simulation.",
      "Python programming exercises.",
      "Written as Jupyter notebooks.",
    ],
    files: [
      { name: "Problem_Formulation_and_the_8_Puzzle_Problem.ipynb" },
      { name: "Vacuum_World_Simulation.ipynb" },
      { name: "Python_programming.ipynb" },
      { name: "README.md" },
    ],
  },
];
