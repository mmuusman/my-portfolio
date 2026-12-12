# Mian Muhammad Usman — Developer Portfolio

Portfolio of **Mian Muhammad Usman**, Full Stack Developer | AI Integrator (Islamabad, Pakistan).
Built with Next.js (App Router), React, TypeScript and Tailwind CSS v4.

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

### Add your profile photo

Save a portrait as **`public/profile.jpg`** (also accepts `.jpeg`, `.png`, `.webp`; a 4:5 portrait around
800×1000 px works best). The hero uses it automatically on the next build/dev reload — no code changes.
Until then, a monogram placeholder is shown.

### Add or update a project

Append an entry to `data/projects.ts`. Add a `demo` URL only after you have opened it and confirmed it works.
Project descriptions should match what the repository actually contains.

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

The route has no rate limiting. If the site gets abused, add rate limiting (for example at your host or CDN) or set a
spending cap on your Gemini API key.

## Fonts

Geist Sans and Geist Mono are self-hosted from `app/fonts/` (SIL Open Font License, see
`app/fonts/LICENSE-Geist-OFL.txt`), so builds do not need to reach Google Fonts.

## Project structure

```
app/            layout, page, global styles, metadata files, API route
components/     section components (hero, about, skills, projects, ...)
data/           editable content
public/         static assets (add profile.jpg here)
```
