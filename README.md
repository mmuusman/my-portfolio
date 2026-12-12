# Mian Muhammad Usman — Developer Portfolio

Portfolio of **Mian Muhammad Usman**, Full Stack Developer | AI Integrator (Islamabad, Pakistan).
Built with Next.js (App Router), React, TypeScript and Tailwind CSS v4, with Motion (Framer Motion), Lenis smooth
scrolling and a Three.js hero scene.

## What is in the design

- **Hero:** your photo in a circular frame over an interactive Three.js "AI core" (a network sphere with orbit
  rings and particles that reacts to the mouse), rotating specialties, magnetic buttons and pointer parallax.
- **Motion:** Lenis smooth scrolling, scroll-linked reveals, an animated floating navbar with active-section
  indicator and a full-screen mobile menu, a scroll progress bar, a follower cursor (mouse users only), and a
  short CSS intro that never blocks interaction.
- **Sections:** About (bento layout), Skills (category selector with spotlight cards), Projects (3D-tilt cards with
  detail dialogs), Experience (scroll-drawn timeline plus education and certifications), Contact, footer.
- **Accessibility and performance:** everything honours `prefers-reduced-motion`; the 3D scene loads only after the
  page is idle, pauses off screen and uses lower detail on phones; if WebGL is unavailable the page still looks
  complete.

## Requirements

- Node.js 20.9 or newer (22 LTS recommended)
- npm 10+

## Run locally

```bash
npm install
cp .env.example .env.local     # optional — only needed for the AI chat assistant
npm run dev                    # http://localhost:3000
```

Production check:

```bash
npm run build
npm run start
```

Other checks: `npm run lint`, and `npx tsc --noEmit` (run `npm run dev` or `npm run build` once first so Next.js
generates its route types).

## Where to edit things

Almost all content lives in `data/`, so you rarely need to touch components.

| What | File |
| --- | --- |
| Name, title, intro, email, GitHub, LinkedIn, site URL, Formspree endpoint | `data/profile.ts` |
| Skill groups | `data/skills.ts` |
| Projects (cards, links, tags) | `data/projects.ts` |
| Work experience, education, certifications | `data/experience.ts` |
| Colors and design tokens | `app/globals.css` (`:root` variables) |
| Page title, description, Open Graph, structured data | `app/layout.tsx` |
| Social preview image | `app/opengraph-image.png` (1200×630) |
| Favicon | `app/icon.svg` |

### Profile photo

The hero reads **`public/profile.jpg`** (also accepts `.jpeg`, `.png`, `.webp`). Use a **square** image, because it
is shown inside a circle; keep the face centred. The included file is a 1200×1200 crop of your supplied photo.
Replace it to change the picture, with no code changes. The alt text comes from your name in `data/profile.ts`.

### Add or update a project

Append an entry to `data/projects.ts` (title, description, tags, repo, optional `demo`, `highlights`, and the
repository's top-level `files`). Add a `demo` URL only after you have opened it and confirmed it works. Project
descriptions should match what the repository actually contains.

### Project previews

Each card shows, in this order:

1. A **real screenshot** if one exists at `public/projects/<slug>.png` (also `.jpg`, `.jpeg`, `.webp`; 16:10 works
   best). The included `public/projects/my-portfolio.jpg` is a genuine 1440×900 capture of this site's hero
   (taken from a local build with the chat button hidden).
2. Otherwise a **cover illustration** (`components/project-cover.tsx`). These are abstract artwork, labelled "Cover
   illustration" on the card, and are not captures of the real interfaces.

To show a real preview for Rovado, the frontend portfolio or the AI labs, take a screenshot of the running
project and save it as `public/projects/rovado.png`, `public/projects/frontend-portfolio.png` or
`public/projects/ai-labs-python.png`. The card switches automatically on the next build. Note that the
`my-portfolio` capture shows this redesigned site; refresh it if you change the hero. The details dialog always shows
the repository's real top-level structure.

## Dependencies and security

`npm audit` reports 0 known vulnerabilities for the committed `package-lock.json` as of December 2026
(Next.js 16.5.1 with patched transitive dependencies). Re-run `npm audit` periodically and update with care:
test with `npm run build` and `npm run lint` after any upgrade.

## Contact form

The form posts JSON to your Formspree endpoint (`formEndpoint` in `data/profile.ts`). It validates name, email and
message in the browser, shows sending / success / error states, and includes a hidden `_gotcha` spam-trap field
that Formspree understands. Formspree endpoints are public by design, so there is no secret to protect there.

## AI chat assistant

`components/ai-chatbot.tsx` calls `app/api/chat/route.ts`, which uses the Google Gemini API.

**Required environment variable:** `GEMINI_API_KEY`

- Local: copy `.env.example` to `.env.local` and paste your own key.
- Production: add `GEMINI_API_KEY` in your hosting provider's environment-variable settings (for Vercel: Project → Settings → Environment Variables), then redeploy.
- The key is read only on the server and is never sent to the browser. `.env*` files are git-ignored (except `.env.example`).
- Without the key the chat replies "Backend Error: Missing API Key Configuration." and the rest of the site works normally.

The assistant's knowledge is generated from the same `data/` files that render the website (skills, experience,
education, certifications, projects, contact details), so editing those files updates the chat automatically.
It is instructed to answer only from that data, to say when it does not know something (for example years of
experience), and to point visitors to your email instead of guessing. Messages are limited to 1,000 characters
and replies to 600 tokens.

### Abuse protection (chat API)

`app/api/chat/route.ts` is the only endpoint that can spend money, so it is defended in layers, all without extra
dependencies:

- **Server-side key only.** The Gemini key is read from `process.env` on the server; it is never sent to the browser,
  never logged, and error details are never returned to the visitor.
- **Input validation.** JSON only (`415` otherwise), request bodies over 4 KB are refused (`413`), the message must
  be a non-empty string of at most 1,000 characters, control characters are stripped, and only a single message is
  accepted (no client-supplied history or system prompt).
- **Same-origin check.** A browser request whose `Origin` header does not match the site is refused (`403`).
  Non-browser clients can still call the API, so this is a speed bump, not a lock.
- **Rate limiting** (`lib/rate-limit.ts`, in-memory sliding window, no dependencies), applied before any Gemini call:

  | Limit | Default | Environment variable (optional) |
  | --- | --- | --- |
  | Per visitor, per minute | 6 | `CHAT_RATE_LIMIT_PER_MINUTE` |
  | Per visitor, per hour | 40 | `CHAT_RATE_LIMIT_PER_HOUR` |
  | All visitors together, per hour (per server instance) | 300 | `CHAT_GLOBAL_LIMIT_PER_HOUR` |

  Over the limit the API answers `429` with a `Retry-After` header and a friendly message that the chat window shows.
  The visitor is identified from `x-vercel-forwarded-for`, `x-real-ip` or `x-forwarded-for`.

**What this does and does not guarantee.** The counters live in the memory of one server instance. On a single Node
server that is exact. On serverless hosting such as Vercel each warm instance has its own counters, and a restart or
a new instance resets them, so the limit is best-effort and an attacker who can spoof forwarded headers can sidestep
the per-visitor limits (the global limit still caps cost per instance). For a hard guarantee also (1) set a monthly
spending/quota cap on your Gemini API key and (2) add a host-level rule, for example Vercel Firewall rate limiting
on `/api/chat`, or move the counters to a shared store such as Redis.

## Deploying (for example on Vercel)

1. Push the project to your own repository and import it in your hosting dashboard (Next.js is detected automatically).
2. Add the environment variable `GEMINI_API_KEY` (see above), then deploy.
3. Set `siteUrl` in `data/profile.ts` to your real domain so the canonical URL, Open Graph tags, sitemap and
   robots file are correct.

## Fonts, icons and licences

- Geist Sans and Geist Mono, and Instrument Serif Italic, are self-hosted from `app/fonts/` (SIL Open Font
  License; licence files included), so builds do not need to reach Google Fonts.
- Technology logos in `data/tech-icons.ts` are paths from the Simple Icons project (CC0 1.0). The marks remain
  trademarks of their owners and are used here only to name the technologies.
- Dependencies added for the redesign: `motion`, `lenis`, `three` (and `@types/three`).

## Project structure

```
app/            layout, page, global styles, metadata files, API route
components/     section components (hero, about, skills, projects, ...), ui/ effects, providers/
lib/            rate limiter used by the chat API
data/           editable content (profile, skills, projects, experience, tech icons)
public/         static assets (profile.jpg; optional projects/<slug>.png screenshots)
```
