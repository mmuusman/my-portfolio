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

export type CaseStudy = {
  /** What the project is for, in one or two sentences. */
  overview: string;
  /** Things a visitor can check in the repository. */
  features: { title: string; text: string }[];
  /** Choices visible in the code, and what they buy. */
  decisions: { title: string; text: string }[];
  /** Honest scope notes: what is simulated, unfinished or practice work. */
  limits: string[];
  /** Id of a system in data/architectures.ts. */
  system?: string;
  /** Commit the facts were read from. */
  verifiedAt: string;
};

export type Project = {
  slug: string;
  title: string;
  /** Short name for tight spaces such as portal labels. */
  short: string;
  kind: "Full-stack" | "Frontend" | "AI coursework";
  description: string;
  /** Only technologies supported by the repository or its public page. */
  tags: string[];
  repo: string;
  /** External deployed URL (optional). */
  demo?: string;
  /** Inline live preview rendered inside the project preview frame. */
  livePreview: LivePreviewConfig;
  /** Set when the preview image is artwork and not a capture of the real interface. It is labelled as such. */
  illustration?: boolean;
  featured?: boolean;
  /** Short, verifiable facts. */
  highlights: string[];
  /** Top-level entries of the repository, read from its public GitHub page. */
  files: { name: string; dir?: boolean }[];
  caseStudy: CaseStudy;
};

/**
 * Project details were read from each repository's source on 27 December 2026.
 * Stars and forks are not displayed.
 *
 * To add a project: append an object below. Cards, the project page, search,
 * the sitemap and the assistant's knowledge all update from it. Give it an
 * artifact in components/world/scenes/portals.ts, or it uses the default one.
 */
export const projects: Project[] = [
  {
    slug: "rovado",
    title: "Rovado — Tech Marketplace",
    short: "Rovado",
    kind: "Full-stack",
    description:
      "An e-commerce tech store with a React storefront, an Express API, Supabase for data and sign-in, and a Gemini-powered support assistant.",
    tags: ["React", "JavaScript", "Vite", "Tailwind CSS", "Node.js", "Express", "Supabase", "Google Gemini API", "Vercel"],
    repo: "https://github.com/mmuusman/rovado-ecommerce-",
    demo: "https://rovado.vercel.app/",
    livePreview: {
      kind: "iframe",
      url: "https://rovado.vercel.app/",
      label: "rovado.vercel.app",
    },
    featured: true,
    highlights: [
      "React storefront with cart, wishlist, checkout, profile and admin pages.",
      "Express API with separate chat, admin, deals and payment routes.",
      "Supabase migration with row level security on orders, profiles and addresses.",
      "Support assistant built on the Google Gemini API, with a rule-based fallback.",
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
    caseStudy: {
      overview:
        "Rovado is an online store for phones, laptops and accessories. It covers the full path of a shop: browsing, accounts, a cart, checkout, order history and an admin area.",
      features: [
        { title: "AI support assistant", text: "The chat route reads up to 30 active products from Supabase and gives them to Gemini with the store's policies, so answers reflect current stock and prices." },
        { title: "Accounts and roles", text: "Supabase handles sign-up, sign-in and password reset. Admin endpoints require a valid token and an admin role on the profile." },
        { title: "Store and admin pages", text: "Category, search, product, cart, wishlist and checkout pages for shoppers. Dashboard, product, order and user pages for admins." },
        { title: "Test scripts", text: "Scripts exercise the API, the test payment flow and the order lifecycle." },
      ],
      decisions: [
        { title: "The Gemini key stays on the server", text: "The browser calls the store's own API, which calls the model. The key never reaches the client." },
        { title: "Every AI reply has a fallback", text: "If the model is missing or fails, a rule-based responder answers common questions, and the response says which source was used." },
        { title: "Access rules live in the database", text: "The Supabase migration defines row level security policies for orders, profiles and addresses, so access is not decided by the interface alone." },
        { title: "Indexes follow the queries", text: "The migration adds indexes on order owner, order date and order items, the columns those pages filter and sort by." },
      ],
      limits: [
        "Checkout is a simulated Stripe sandbox with test cards and mock payment intents. No real payment is taken.",
        "The storefront and its products are a demonstration, not a trading business.",
      ],
      system: "rovado",
      verifiedAt: "5853ea0",
    },
  },
  {
    slug: "my-portfolio",
    title: "Developer Portfolio",
    short: "This site",
    kind: "Full-stack",
    description:
      "This website: a Next.js application with a custom Three.js engine, a grounded AI assistant, an interactive engineering lab and a working contact form.",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Three.js", "Google Gemini API", "Vercel"],
    repo: "https://github.com/mmuusman/my-portfolio",
    demo: "https://mian-usman-portfolio.vercel.app/",
    livePreview: {
      kind: "iframe",
      url: "/",
      label: "This site, inside itself",
    },
    highlights: [
      "Built with Next.js, TypeScript and Tailwind CSS.",
      "One WebGL context renders every 3D scene, with static artwork as a fallback.",
      "AI assistant served by a rate-limited, server-side API route.",
      "Contact form that delivers messages through Formspree.",
    ],
    files: [
      { name: "app", dir: true },
      { name: "components", dir: true },
      { name: "data", dir: true },
      { name: "lib", dir: true },
      { name: "public", dir: true },
      { name: "tests", dir: true },
      { name: "package.json" },
      { name: "README.md" },
    ],
    caseStudy: {
      overview:
        "A portfolio that demonstrates the work instead of only listing it. The 3D scenes, algorithm demos and assistant are all working software, driven by a few typed data files.",
      features: [
        { title: "A single 3D engine", text: "One renderer draws each scene into the part of the page that owns it, and stops drawing whatever scrolls out of view." },
        { title: "A grounded assistant", text: "Answers come from the site's own data. When Gemini is not available, a built-in index answers and says so." },
        { title: "An engineering lab", text: "A trainable neural network, a search visualiser, a request simulator and an architecture builder, all running in the browser." },
        { title: "Readable without 3D", text: "Every page is prerendered HTML. The 3D layer adds to it and is never needed to read or navigate." },
      ],
      decisions: [
        { title: "Data files instead of a CMS", text: "Pages, search, metadata and the assistant read the same typed modules, so they cannot disagree with each other." },
        { title: "Three.js without a wrapper", text: "Scenes share one context, and that needed direct control over viewports and disposal. It also kept the dependency list short." },
        { title: "Quality that adapts", text: "The engine measures frame time and lowers resolution, then detail, and finally falls back to static artwork." },
        { title: "The model proposes, the server decides", text: "The assistant can only suggest links from an allowlist, and the server removes anything else." },
      ],
      limits: [
        "Chat rate limits are held in the memory of each server instance, so they are best effort on serverless hosting.",
      ],
      system: "portfolio",
      verifiedAt: "this deployment",
    },
  },
  {
    slug: "frontend-portfolio",
    title: "Frontend Portfolio",
    short: "Frontend",
    kind: "Frontend",
    description:
      "A responsive portfolio written from scratch in plain HTML5, CSS3 and JavaScript, with a header that changes on scroll and scroll-based section highlighting.",
    tags: ["HTML5", "CSS3", "JavaScript", "Figma"],
    repo: "https://github.com/mmuusman/frontend-portfolio",
    livePreview: {
      kind: "iframe",
      url: "/previews/frontend-portfolio/index.html",
      label: "frontend-portfolio",
    },
    highlights: [
      "Plain HTML, CSS and JavaScript with no frameworks.",
      "Built from a Figma design as figma-to-code practice.",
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
    caseStudy: {
      overview:
        "A practice project for the fundamentals: turning a Figma design into a page using only what the browser provides.",
      features: [
        { title: "Scroll-aware header", text: "A class toggles once the page passes a threshold, and CSS handles the visual change." },
        { title: "Section highlighting", text: "The script tracks which section is in view and marks its link in the navigation." },
        { title: "Responsive layout", text: "Flexbox, custom properties and a consistent spacing scale, all written by hand." },
      ],
      decisions: [
        { title: "No framework on purpose", text: "Working without React or Tailwind makes the cascade, the DOM and event handling visible." },
        { title: "Semantic landmarks", text: "Header, nav, main, section and footer elements give the page structure that assistive technology can use." },
      ],
      limits: ["This is practice work. Its form handles submission in the page and does not send a message."],
      verifiedAt: "91d9163",
    },
  },
  {
    slug: "ai-labs-python",
    title: "AI Labs in Python",
    short: "AI Labs",
    kind: "AI coursework",
    description:
      "Artificial intelligence lab work in Python notebooks: solving the 8-puzzle with breadth-first search, and vacuum-world agents from simple reflex to model-based.",
    tags: ["Python", "Jupyter Notebook"],
    repo: "https://github.com/mmuusman/ai-labs-python",
    livePreview: {
      kind: "ai-lab",
      label: "ai-labs-python (interactive)",
    },
    illustration: true,
    highlights: [
      "Breadth-first search solver for the 8-puzzle.",
      "Solvability check that avoids searching impossible boards.",
      "Vacuum-world agents: reflex, random and model-based.",
      "Written as Jupyter notebooks.",
    ],
    files: [
      { name: "Problem_Formulation_and_the_8_Puzzle_Problem.ipynb" },
      { name: "Vacuum_World_Simulation.ipynb" },
      { name: "Python_programming.ipynb" },
      { name: "README.md" },
    ],
    caseStudy: {
      overview:
        "University lab notebooks that formulate classic AI problems from first principles: states, actions, goals and costs.",
      features: [
        { title: "8-puzzle solver", text: "Breadth-first search returns a shortest solution and counts how many states it expanded." },
        { title: "Solvability check", text: "Counting inversions shows whether a board can be solved at all, before any search begins." },
        { title: "Depth against effort", text: "One task tables and plots solution depth against nodes expanded for random boards." },
        { title: "Four vacuum-world programs", text: "A reflex agent, a random agent, a model-based agent that knows when to stop, and a 3 × 3 grid version." },
      ],
      decisions: [
        { title: "States as tuples", text: "Tuples are hashable, so the explored set can test membership in constant time on average." },
        { title: "Memory changes behaviour", text: "The reflex agent keeps moving after both rooms are clean. Remembering visited rooms lets the model-based agent stop and score higher." },
      ],
      limits: [
        "This is coursework. The interactive version on this site is a TypeScript port, not the notebooks themselves.",
      ],
      verifiedAt: "9cf74be",
    },
  },
];

export const projectBySlug = (slug: string) => projects.find((project) => project.slug === slug);

/** Which part of a product each tag belongs to. Used to compare projects like for like. */
const areas: Record<string, string[]> = {
  Frontend: ["React", "Next.js", "Three.js", "Vite", "Tailwind CSS", "HTML5", "CSS3"],
  Languages: ["TypeScript", "JavaScript", "Python"],
  "Backend and data": ["Node.js", "Express", "Supabase"],
  AI: ["Google Gemini API"],
  "Tools and hosting": ["Vercel", "Figma", "Jupyter Notebook"],
};
export const techAreas = Object.entries(areas).map(([name, tags]) => ({ name, tags }));

/** Every tag, most used first. */
export const allTags = [...new Set(projects.flatMap((project) => project.tags))].sort((a, b) => countOf(b) - countOf(a) || a.localeCompare(b));
function countOf(tag: string) {
  return projects.filter((project) => project.tags.includes(tag)).length;
}
