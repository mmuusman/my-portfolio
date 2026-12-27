/**
 * What each Project Studio runs, and what is real about it. The studio pages,
 * their labels and the assistant all read this file, so they cannot disagree.
 *
 * live:   the deployed site itself, inside a frame.
 * local:  the project's own code, or a full implementation, running in this site.
 * guided: a demonstration written for visitors. It is not the product.
 */
export type ExperienceState = "live" | "local" | "guided";

/** Which part of the site draws the experience. */
export type Surface =
  | { kind: "site"; url: string }
  | { kind: "page"; url: string; sections: { name: string; hash: string }[] }
  | { kind: "store" }
  | { kind: "showcase" }
  | { kind: "search" }
  | { kind: "agents" };

export type Experience = {
  id: string;
  name: string;
  state: ExperienceState;
  surface: Surface;
  /** One or two sentences under the title. */
  about: string;
  /** Things worth doing first. */
  tryThis: string[];
  real: string[];
  simulated: string[];
  /** How the demo itself is put together. */
  runs: string;
};

export type Studio = {
  slug: string;
  title: string;
  experiences: Experience[];
  /** Questions offered in the studio. The built-in answers cover every one of them. */
  ask: string[];
  /** How the project's own interface is built. */
  frontend: string;
  /** Whether and how the project uses AI. */
  ai: string;
  /** What anyone can check without asking Usman. */
  verify: string[];
};

const COMMON = ["What is real and what is simulated here?", "What can I try in this demo?"];

export const studios: Studio[] = [
  {
    slug: "rovado",
    title: "Rovado studio",
    experiences: [
      {
        id: "live",
        name: "Live store",
        state: "live",
        surface: { kind: "site", url: "https://rovado.vercel.app/" },
        about: "The deployed storefront, running in a frame. Everything inside the frame comes from rovado.vercel.app.",
        tryThis: ["Open a category and look through its products.", "Search for a product and open its page.", "Switch to Mobile and see how the layout changes."],
        real: ["The deployed React storefront, exactly as it is served to any visitor.", "Links inside the store work inside the frame."],
        simulated: ["Checkout is a Stripe sandbox with test cards. No real payment is taken.", "The products are a demonstration catalogue, not a trading business."],
        runs: "The server first checks whether the store allows itself to be framed. The store then loads in a sandboxed frame that cannot open new tabs, move this page elsewhere or reach its data. Browsers keep a framed site's storage separate, so a cart from another visit does not appear here. To sign in, open the store in its own tab, where you can see its address.",
      },
      {
        id: "guided",
        name: "Guided storefront",
        state: "guided",
        surface: { kind: "store" },
        about: "A small storefront written for this studio, with sample products. It is not Rovado's code and it never contacts Rovado.",
        tryThis: ["Filter by category, then sort by price.", "Search for \"wireless\" and open a result.", "Add two items to the cart and change a quantity.", "Save something to the wishlist, then start the checkout to see where the demo stops."],
        real: ["Search, filters, sorting, wishlist and cart totals run in your browser."],
        simulated: ["Products, prices and stock are invented samples.", "There is no account, order or payment. Checkout stops with an explanation."],
        runs: "A React component with all of its state in this tab. It sends no requests, and closing or resetting it clears everything.",
      },
    ],
    ask: ["Explain this project's architecture", "What technology does this project use?", ...COMMON, "Does it use AI?"],
    frontend: "The storefront is a React 18 app built with Vite. React Router handles the pages for the catalogue, cart, checkout, profile and admin. React contexts hold the sign-in, cart and wishlist state, and Tailwind CSS does the styling.",
    ai: "Yes. Rovado has a support assistant built on the Google Gemini API. It gets up to 30 active products with each question, and a rule-based reply takes over when the model is unavailable.",
    verify: ["The source code is public on GitHub.", "The deployed store is public, and the Live store in this studio is that same site.", "Sales, traffic and customer numbers are not published, and this site makes no claims about them."],
  },
  {
    slug: "my-portfolio",
    title: "Portfolio studio",
    experiences: [
      {
        id: "showcase",
        name: "Component showcase",
        state: "local",
        surface: { kind: "showcase" },
        about: "Five working parts of this website, taken out of their pages. They are the same components the site uses, not copies.",
        tryThis: ["Select a module of the Neural Engine.", "Pick a skill group and turn the constellation.", "Send a request through the architecture and step through it.", "Train the neural network, then move the point."],
        real: ["Every scene is the site's own component, drawn by the site's one WebGL context.", "The neural network really trains in your browser."],
        simulated: ["One of the three architecture models is a teaching example. It is labelled as conceptual."],
        runs: "The site does not load itself in a frame. The parts are rendered directly in this page, so they share its renderer, theme and quality settings.",
      },
    ],
    ask: ["Explain this project's architecture", "How does its frontend work?", ...COMMON, "Which parts are publicly verifiable?"],
    frontend: "Next.js prerenders the pages from typed data files, so the text is there before any script runs. React adds the interactive parts. One Three.js canvas sits behind the page and draws each 3D scene into the place its element holds, and scenes that are off screen are skipped.",
    ai: "Yes. The assistant uses the Google Gemini API through a server route that checks and limits every request. It answers from this site's own records, and a built-in index answers when Gemini is unavailable.",
    verify: ["The source code of this site is public on GitHub.", "You are using the deployed project right now, and the network lab trains in your own browser.", "Visitor numbers are not published, and this site makes no claims about them."],
  },
  {
    slug: "frontend-portfolio",
    title: "Frontend studio",
    experiences: [
      {
        id: "page",
        name: "Original page",
        state: "local",
        surface: { kind: "page", url: "/previews/frontend-portfolio/index.html", sections: [{ name: "Top", hash: "top" }, { name: "About", hash: "about" }, { name: "Contact", hash: "contact" }] },
        about: "The project's own HTML, CSS and JavaScript, served from this site and running in a frame.",
        tryThis: ["Scroll down and watch the header change.", "Use the page's own navigation, or the section buttons above it.", "Switch to Mobile to see the layout stack.", "Send the form and read the reply."],
        real: ["The HTML, CSS and JavaScript files of the repository, with its layout, animations and scroll behaviour."],
        simulated: ["The form is a demo that runs only in the page. It says the message was sent, but nothing leaves your browser.", "This copy differs from the repository in three small ways: a current email address, the footer line, and a thank-you note in the page instead of a pop-up."],
        runs: "Static files in a sandboxed frame with no access to this site. Reloading starts the page again from the top.",
      },
    ],
    ask: ["How does its frontend work?", "What technology does this project use?", ...COMMON, "Which parts are publicly verifiable?"],
    frontend: "It is one HTML page with header, navigation, main, section and footer elements. Hand-written CSS uses flexbox and custom properties for the layout. A short script changes the header once the page scrolls and marks the section in view in the navigation.",
    ai: "No. It is HTML, CSS and JavaScript written by hand, without a framework, a server or an AI service.",
    verify: ["The source code is public on GitHub.", "The page in this studio is a copy of those files, and its few differences are listed in the Guide."],
  },
  {
    slug: "ai-labs-python",
    title: "AI Labs studio",
    experiences: [
      {
        id: "search",
        name: "8-puzzle search",
        state: "local",
        surface: { kind: "search" },
        about: "Watch a search open one board at a time. This is a TypeScript port of the notebook's solver, running in your browser.",
        tryThis: ["Slide tiles by hand, or shuffle the board.", "Run breadth-first search, then A*, on the same board.", "Drag the timeline to any board the search opened.", "Measure both searches on your own device."],
        real: ["The searches, the counts and the timings are computed in your browser as you watch."],
        simulated: ["The Python notebooks are not running here.", "A* was added for this site. The notebook uses breadth-first search."],
        runs: "Plain TypeScript functions with no server. The 3D tree shows the boards in the order the search really opened them.",
      },
      {
        id: "agents",
        name: "Vacuum world",
        state: "local",
        surface: { kind: "agents" },
        about: "Three agents clean two rooms with different rules. This is a TypeScript port of the notebook's simulation.",
        tryThis: ["Step the reflex agent until both rooms are clean, then keep going.", "Try the model-based agent and see when it stops.", "Step back to compare what the agent knew.", "Compare all three over a thousand random starts."],
        real: ["Each step applies the agent's rule to the state you see. Scores and averages are computed in your browser."],
        simulated: ["The rooms are a toy world.", "The Python notebooks are not running here."],
        runs: "A pure function takes the current state and returns the next one, which is why every step can be undone.",
      },
    ],
    ask: ["What can I try in this demo?", "What is real and what is simulated here?", "How does breadth-first search work here?", "Does it use AI?", "Which parts are publicly verifiable?"],
    frontend: "The project itself is a set of Python notebooks, so it has no frontend of its own. The interface in this studio belongs to this website: React components around plain TypeScript functions.",
    ai: "Yes, but not a language model. The coursework covers classic AI: breadth-first search on the 8-puzzle, and rule-based agents in a vacuum world. No AI service is called.",
    verify: ["The notebooks are public on GitHub, including the solver, the solvability check and the agents.", "The searches and averages in this studio are computed in your browser, so you can repeat them.", "The TypeScript port is part of this site's public source code."],
  },
];

export const studioBySlug = (slug: string) => studios.find((studio) => studio.slug === slug);

/** The experience with this id, or the studio's first one. */
export const experienceOf = (studio: Studio, id: string | undefined) => studio.experiences.find((item) => item.id === id) ?? studio.experiences[0];

export const stateNames: Record<ExperienceState | "unavailable", string> = {
  live: "Live embedded",
  local: "Local interactive demo",
  guided: "Guided simulation",
  unavailable: "Preview unavailable",
};

export const stateNotes: Record<ExperienceState | "unavailable", string> = {
  live: "The deployed site is running in a frame.",
  local: "Real code is running inside this site.",
  guided: "A demonstration written for visitors. It is not the product.",
  unavailable: "This cannot run here right now.",
};
