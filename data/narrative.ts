/** Short written positions, each supported by the projects, roles or skills in the other data files. */
export const approach = [
  { title: "Full-stack products", text: "Frontend, backend and data as one piece of work. Rovado covers a storefront, an API, sign-in, a database and an admin area." },
  { title: "Practical AI", text: "Language models behind a server route, given real records to answer from, with limits and a fallback for when they fail." },
  { title: "Data and access", text: "Relational schemas, row level security and indexes chosen for the queries that run." },
  { title: "Everyday workflow", text: "Git and GitHub for every change, Figma for design, Vercel to ship, and AI-assisted tools to explore ideas faster." },
];

/** Longer version for the About page. `project` names the repository that shows it. */
export const principles = [
  { title: "Trust nothing from the client", text: "Anything sent to a browser can be read or changed. Keys stay on the server, and every request is checked there even when the form already checked it.", project: "my-portfolio" },
  { title: "Plan for the model to fail", text: "A language model can be slow, unavailable or wrong. Each AI feature needs a time limit, a plainer fallback and an honest label for which one answered.", project: "rovado" },
  { title: "Ground answers in records", text: "Give the model the facts it needs and tell it to stay with them. That is more useful than a longer prompt.", project: "my-portfolio" },
  { title: "Learn the layer underneath", text: "Writing a site without a framework, or a search without a library, makes the tools on top of them easier to use well.", project: "frontend-portfolio" },
  { title: "Measure before searching", text: "A cheap check can save an expensive one. Counting inversions tells you an 8-puzzle is impossible before a search opens a single board.", project: "ai-labs-python" },
];
