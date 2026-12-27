/**
 * Systems shown in the Architecture World and on project pages.
 * `conceptual: true` means the diagram teaches a general pattern. Every other
 * system describes a public repository and was checked against its source.
 */
export type NodeKind = "client" | "frontend" | "gateway" | "auth" | "server" | "database" | "ai" | "service";

export type SystemNode = {
  id: string;
  kind: NodeKind;
  label: string;
  tech: string;
  role: string;
  /** Grid position: x runs left to right, z runs back to front. */
  x: number;
  z: number;
};

export type SystemStep = { from: string; to: string; title: string; detail: string };

export type SystemModel = {
  id: string;
  name: string;
  conceptual?: boolean;
  summary: string;
  source?: string;
  nodes: SystemNode[];
  edges: [string, string][];
  steps: SystemStep[];
};

export const systems: SystemModel[] = [
  {
    id: "ai-app",
    name: "AI application",
    conceptual: true,
    summary: "The general shape of a full-stack product with an AI feature. Follow one question from the browser to the model and back.",
    nodes: [
      { id: "client", kind: "client", label: "Client", tech: "Browser or mobile app", role: "Where the person is. It holds no secrets, because anything shipped to a device can be read.", x: -3, z: 0.9 },
      { id: "frontend", kind: "frontend", label: "Frontend", tech: "React, Next.js", role: "Turns state into an interface, checks input early for fast feedback, and shows loading and error states.", x: -1.8, z: -0.9 },
      { id: "api", kind: "gateway", label: "API", tech: "REST over HTTP", role: "The only door into the system. It validates every request again, because clients can be bypassed.", x: -0.4, z: 0.7 },
      { id: "auth", kind: "auth", label: "Authentication", tech: "Tokens and roles", role: "Confirms who is calling and what they may do before any data is touched.", x: 0.2, z: -1.5 },
      { id: "db", kind: "database", label: "Database", tech: "SQL or document store", role: "The source of truth. It returns the records the answer should be based on.", x: 1.7, z: -0.7 },
      { id: "ai", kind: "ai", label: "AI service", tech: "LLM API", role: "Writes an answer from the question and the retrieved records. It can be wrong, so its output is treated as untrusted text.", x: 2.8, z: 1.1 },
    ],
    edges: [["client", "frontend"], ["frontend", "api"], ["api", "auth"], ["api", "db"], ["api", "ai"]],
    steps: [
      { from: "client", to: "frontend", title: "A person asks a question", detail: "The interface captures the text and shows that work has started." },
      { from: "frontend", to: "api", title: "The frontend calls the API", detail: "A POST request carries the question and a session token as JSON." },
      { from: "api", to: "auth", title: "The API checks identity", detail: "An invalid token stops here with 401, before any cost is incurred." },
      { from: "api", to: "db", title: "Relevant records are fetched", detail: "Only rows this user may see are selected. This is the retrieval in RAG." },
      { from: "api", to: "ai", title: "The model writes an answer", detail: "The prompt holds rules, the retrieved records and the question, with a limit on output length." },
      { from: "api", to: "frontend", title: "The response returns", detail: "The API checks the text and sends it back. The interface renders it as text, never as code." },
    ],
  },
  {
    id: "rovado",
    name: "Rovado",
    summary: "The tech store as built in its repository: a React storefront, an Express API, Supabase, and a Gemini support assistant.",
    source: "https://github.com/mmuusman/rovado-ecommerce-",
    nodes: [
      { id: "client", kind: "client", label: "Shopper", tech: "Browser", role: "Browses products, manages a cart and wishlist, signs in and checks out.", x: -3, z: 0.9 },
      { id: "frontend", kind: "frontend", label: "Storefront", tech: "React 18, Vite, React Router", role: "Pages for the catalogue, cart, checkout, profile and admin. Contexts hold auth, cart and wishlist state.", x: -1.8, z: -0.9 },
      { id: "api", kind: "server", label: "Express API", tech: "Node.js, Express 4", role: "Separate routes for chat, admin, deals and payment, plus a health check.", x: -0.2, z: 0.7 },
      { id: "auth", kind: "auth", label: "Auth middleware", tech: "Supabase Auth", role: "requireUser verifies the bearer token. requireAdmin then checks the role stored on the profile.", x: 0.4, z: -1.5 },
      { id: "db", kind: "database", label: "Supabase", tech: "Postgres with row level security", role: "Stores products, orders, order items, profiles and addresses. Row level security policies cover orders, profiles and addresses.", x: 1.9, z: -0.6 },
      { id: "ai", kind: "ai", label: "Support assistant", tech: "Google Gemini API", role: "Answers store questions with up to 30 active products added to its instructions. A rule-based reply takes over if the model is unavailable.", x: 2.7, z: 1.2 },
      { id: "pay", kind: "service", label: "Checkout sandbox", tech: "Simulated Stripe test flow", role: "Checks test cards and creates mock payment intents. It never charges a real card.", x: 0.6, z: 2 },
    ],
    edges: [["client", "frontend"], ["frontend", "api"], ["frontend", "db"], ["api", "auth"], ["api", "db"], ["api", "ai"], ["api", "pay"]],
    steps: [
      { from: "client", to: "frontend", title: "A shopper opens the support chat", detail: "The chat is mounted once, above the router, so it follows them across pages." },
      { from: "frontend", to: "api", title: "The message goes to /api/chat", detail: "The route rejects an empty message with 400." },
      { from: "api", to: "db", title: "Active products are read", detail: "Up to 30 rows with title, category, brand, price and stock." },
      { from: "api", to: "ai", title: "Gemini answers from the inventory", detail: "Store policies and those product rows form the system instruction." },
      { from: "api", to: "frontend", title: "The reply names its source", detail: "The response says whether Gemini or the built-in knowledge base wrote it." },
    ],
  },
  {
    id: "portfolio",
    name: "This portfolio",
    summary: "The site you are using. One server route handles AI, and the 3D layer runs entirely in your browser.",
    source: "https://github.com/mmuusman/my-portfolio",
    nodes: [
      { id: "client", kind: "client", label: "Visitor", tech: "Browser", role: "Receives readable HTML first. WebGL loads later and is optional.", x: -3, z: 0.9 },
      { id: "frontend", kind: "frontend", label: "Next.js app", tech: "React 19, TypeScript, Tailwind CSS", role: "Pages are prerendered from typed data files.", x: -1.6, z: -0.9 },
      { id: "world", kind: "service", label: "3D engine", tech: "Three.js, GLSL", role: "A single WebGL context draws every scene and pauses whatever is off screen.", x: -0.4, z: 1.6 },
      { id: "api", kind: "gateway", label: "Chat route", tech: "Next.js route handler", role: "Checks origin, size and shape, then applies rate limits before any paid call.", x: 0.6, z: -0.7 },
      { id: "data", kind: "database", label: "Data files", tech: "Typed TypeScript modules", role: "One source of truth for the pages, the search index and the assistant. There is no database.", x: 1.7, z: 1.1 },
      { id: "ai", kind: "ai", label: "Gemini", tech: "Google Gemini API", role: "Phrases answers from the data files. Without it, a built-in index answers instead.", x: 2.9, z: -0.6 },
    ],
    edges: [["client", "frontend"], ["frontend", "world"], ["frontend", "api"], ["frontend", "data"], ["api", "data"], ["api", "ai"]],
    steps: [
      { from: "client", to: "frontend", title: "You ask the assistant something", detail: "Recent turns are kept in memory for this visit only." },
      { from: "frontend", to: "api", title: "The question reaches the chat route", detail: "Cross-site, oversized or malformed requests stop here, and so do requests over the rate limit." },
      { from: "api", to: "data", title: "Facts are loaded", detail: "The prompt is built on the server from the same files that render this page." },
      { from: "api", to: "ai", title: "Gemini writes a grounded answer", detail: "It must return a fixed JSON shape and may only suggest links from an allowlist." },
      { from: "api", to: "frontend", title: "The answer is checked and shown", detail: "Unknown links are dropped and the text is rendered without raw HTML." },
    ],
  },
];

export const systemById = (id: string) => systems.find((system) => system.id === id);
