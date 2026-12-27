# The Engineer's Multiverse

The portfolio of **Mian Muhammad Usman**, Software Engineering × AI Integration. One WebGL world runs behind the whole site: a neural engine that takes itself apart and becomes a system diagram, a constellation of skills, gates onto projects, a neural network you can train, a timeline, and finally a name. A sculpted 3D profile stands behind the portrait, and every project can be used in a studio without leaving the site.

Everything the 3D shows is also ordinary HTML. The site is complete without WebGL, without motion, and without an AI key.

![The homepage: a portrait inside a ringed engine, wired to frontend, backend, AI and data modules](public/projects/my-portfolio.jpg)

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Three.js, Motion, Lenis and the Google Gemini API.

## Run it

Node.js 20.9 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
```

The assistant works without a key: it answers from a built-in index of the site's own data and says so. To use Gemini, copy `.env.example` to `.env.local` and fill in `GEMINI_API_KEY`.

## Check it

```bash
npm run lint
npm run typecheck        # after one dev or build run, which generates the route types
npm run build
npx playwright install chromium   # once
npm run test:unit        # algorithms, assistant safety, rate limiter. No server needed
npm test                 # everything. Needs a build first; it starts `next start` itself
```

The browser tests run with an empty `GEMINI_API_KEY`, so they never spend quota, and they intercept Formspree, so they never send mail.

## Pages

| Route | What it is |
| --- | --- |
| `/` | The journey: engine, about, architecture, skills, projects, lab, experience, contact |
| `/projects` | Search, filter by kind or technology, compare up to three |
| `/projects/[slug]` | Case study, live preview, architecture, and questions about the project |
| `/projects/[slug]/studio` | The project itself, running: on four device sizes, full screen, with a guide to what is real |
| `/profile` | The human behind the code: a 3D portrait to turn, with skills, AI, projects, experience and contact around it |
| `/lab` | Neural network, search and agents, request journey, architecture builder |
| `/about` | How I work, and the identity card |
| `/experience` | Résumé, with a print layout |
| `/contact` | Form and direct links |

`Ctrl K` or `Cmd K` opens search and commands on every page. The sliders icon holds 3D quality, reduced motion and sound (off on every visit).

## Change the content

Pages, search, metadata, structured data and the assistant all read the same files, so one edit updates everything.

| What | Where |
| --- | --- |
| Name, positioning, email, links, site address, Formspree endpoint | `data/profile.ts` |
| Projects and case studies | `data/projects.ts` |
| Skills, notes and which project shows them | `data/skills.ts` |
| Jobs, education, certifications | `data/experience.ts` |
| System diagrams | `data/architectures.ts` |
| What each studio runs, and what is real or simulated | `data/studios.ts` |
| Sample products of the guided storefront | `data/demo-store.ts` |
| About page text | `data/narrative.ts` |
| Colours, type and spacing | `app/globals.css` |

**Portrait:** replace `public/profile.jpg` with a square photo, face centred. The 3D profile uses `public/identity/portrait.webp`, which is the same photo with its background removed and nothing else changed, so replace both together.

**Add a project:** add an entry to `data/projects.ts`. Its page, card, gate, sitemap entry and share image follow. Give it a studio in `data/studios.ts` too; a unit test checks that every project has one. Describe only what the repository contains, and set `demo` only after opening it.

**Project image:** save a real capture as `public/projects/<slug>.png` (`.jpg` and `.webp` also work, 16:10 is best). If the image is artwork and not a capture, set `illustration: true` so the site labels it that way. `ai-labs-python.png` is labelled like this today. Without an image, the site shows the repository's file structure.

## Deploy

1. Import the repository in Vercel. Next.js is detected.
2. Add `GEMINI_API_KEY` as an environment variable if you want Gemini answers.
3. Put a spending cap on that key. The built-in rate limit is best-effort on serverless hosting; [the architecture guide](docs/ARCHITECTURE.md#abuse-protection) explains why and what to add.
4. If the address changes, update `siteUrl` in `data/profile.ts`.

## How it is built

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) covers the 3D engine, quality levels, the assistant, security, accessibility, measured performance and known limits.

## Licences

Archivo, Geist Sans and Geist Mono are self-hosted subsets under the SIL Open Font License (`app/fonts/`). Technology logos in `data/tech-icons.ts` come from Simple Icons (CC0); the marks belong to their owners.
