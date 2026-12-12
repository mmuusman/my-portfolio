export type Project = {
  slug: string;
  title: string;
  description: string;
  /** Only technologies supported by the repository or its public page. */
  tags: string[];
  repo: string;
  /** Add a live URL only after you have opened it and confirmed it works. */
  demo?: string;
  featured?: boolean;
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
    featured: true,
  },
  {
    slug: "my-portfolio",
    title: "Developer Portfolio",
    description:
      "This website: a Next.js and Tailwind CSS portfolio with a working contact form and an AI chat assistant.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS"],
    repo: "https://github.com/mmuusman/my-portfolio",
  },
  {
    slug: "frontend-portfolio",
    title: "Frontend Portfolio",
    description:
      "A responsive portfolio written from scratch in plain HTML5, CSS3 and JavaScript, with form handling, a header that changes on scroll and scroll-based section highlighting.",
    tags: ["HTML5", "CSS3", "JavaScript"],
    repo: "https://github.com/mmuusman/frontend-portfolio",
  },
  {
    slug: "ai-labs-python",
    title: "AI Labs in Python",
    description:
      "Artificial Intelligence lab work in Python notebooks, covering problem formulation with the 8-puzzle problem, a vacuum world simulation and Python programming exercises.",
    tags: ["Python", "Jupyter Notebook"],
    repo: "https://github.com/mmuusman/ai-labs-python",
  },
];
