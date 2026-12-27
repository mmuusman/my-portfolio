# Architecture

## Layout

```
app/                 routes, metadata, share images, the chat API
components/
  world/             the 3D engine
    engine/          renderer, quality, materials, particle swarm (no page knowledge)
    scenes/          one file per scene
    runtime.ts       connects React to the engine; never imports Three.js
    stage.tsx        <Stage>: a box on the page that a scene is drawn into
  profile/           the 3D profile
  studio/            project studios: device frame, checked iframe, demos
  home/ projects/ lab/ ai/ contact/   features
  site/              navigation, palette, assistant, settings, immersive view
  ui/ brand/         shared pieces and the MMU mark
data/                all content, typed
lib/                 stores, algorithms, assistant logic, rate limiter
tests/               unit and browser tests
```

Pages are prerendered. Client components are the interactive parts only.

## The 3D world

**One canvas.** `WorldCanvas` puts a single fixed canvas behind the content. Each `<Stage>` registers its element and scene. Every frame, the engine draws each visible scene into its element's rectangle with a scissor and viewport. There is one context to manage and one place to pause, and scenes can hand over to each other as the page scrolls.

**Labels are HTML.** An element with `data-anchor="id"` is moved onto the 3D point of the same name, so every node is a real button with focus and a name. When nothing is being drawn, the same label sits at a fixed point over a still drawing.

**The swarm** is one particle system that changes shape between sections. It is the thread that ties the scenes together.

**Loading.** Three.js downloads only when a stage is near the viewport and the page is idle. Scenes are separate chunks.

**It stops when it can:** scenes out of view are not drawn, and the loop halts when the tab is hidden, when a dialog covers the page (`coverWorld`), and between changes when motion is reduced.

**A stage can be scaled.** Studios show stages inside a scaled-down device. Labels are placed in the element's own pixels, so they stay on their points, and boards use container queries, so they lay out for the device and not for the window.

**The way into a studio.** `studioEntry` names the project being entered. Its gate animates, and asks the engine (`emit({ spread })`) to draw its stage across the whole window while the page fades and `StudioEntry` shows the title. After one second the route changes. Without 3D, with reduced motion, or when no gate is on screen, the same link simply opens the studio.

**Adding a scene:** write a `SceneFactory` in `scenes/`, add its state type to `states.ts` and its loader to `index.ts`, then render `<Stage scene="…" state={…} still={…}>`. Always give it a `still`.

### Quality

| Level | Particles | Resolution cap | Materials |
| --- | --- | --- | --- |
| Cinematic | 14,000 | 2x | Clearcoat and thin-film colour |
| Balanced | 5,000 | 1.5x | Standard metal, simpler curves |
| Lite | none | none | Still drawings, no WebGL |

*Automatic* starts at Cinematic, or at Balanced on phones and modest hardware. It uses still drawings with data saver on, without WebGL 2, or when the browser renders in software. It watches frame time and lowers resolution, then the level, then turns 3D off. A level the visitor picks is respected.

If the WebGL context is lost, the still drawings return until the browser restores it.

## The 3D profile

`/profile` is one scene (`scenes/identity.ts`) with six states: the portrait, and a zone each for engineering, AI, projects, experience and contact. The zone is kept in the address after `#`. A smaller version of the same scene is used on the homepage, the About page and the contact page.

**The portrait** is `public/identity/portrait.webp`: the photo from `public/profile.jpg` with its background removed. The face is not retouched, generated or reshaped. The scene places it on a gently curved surface and adds depth with layers around it. It is not a 3D scan, and the site does not call it one.

Everything the pointer can do has a button and a key: arrows turn, plus and minus zoom, `0` resets, Escape leaves focus mode. The network in the AI zone is the one from the lab, and it really trains.

## Project studios

`data/studios.ts` lists what each studio runs, its label, and what is real or simulated. The page, the labels and the assistant read the same record.

| Label | Meaning | Used for |
| --- | --- | --- |
| Live embedded | The deployed site, in a frame | Rovado, first tab |
| Local interactive demo | The project's own code, or a full port of it, running in this site | This portfolio, the frontend portfolio, AI Labs |
| Guided simulation | A demonstration written for visitors | Rovado, second tab |
| Preview unavailable | The real one cannot run here now | Any frame that is refused or cannot be reached |

**Frames are checked, not trusted.** An iframe's `load` event also fires for the error page a browser shows after a refusal. So `GET /api/frame-check/<slug>` first asks the site for its headers and `lib/frame-policy.ts` reads `frame-ancestors` and `X-Frame-Options` the way a browser does. No frame is created until the answer is yes. A refusal is respected and the guided demo is offered. The route takes a project name and never an address, so it cannot be used to reach other servers. There is no proxy.

**Sandbox.** The live frame cannot open windows or move this page elsewhere. The local copy also has no access to this site's origin.

**This site is never framed inside itself.** Its studio renders five of its real components instead.

**The search studio** records a real search (`traceSearch`) and replays it. A unit test checks the recording against the solvers. Recordings stop once 1,500 boards have been met; the solvers behind the measurements do not.

## The assistant

`POST /api/chat` takes up to eight turns and an optional context (a project, a studio with its open demo, or a lab topic). Unknown names are dropped.

1. Check origin, content type and size, then validate every field.
2. Apply the rate limit, before anything that costs money.
3. Ask Gemini with the site's data as its only source on Usman. It must answer as JSON: reply, basis, link ids.
4. Check that JSON. Links are ids from an allowlist (`lib/ai/links.ts`); unknown ids are dropped and unknown web addresses are removed from the text.
5. If there is no key, or a model fails or takes over 7 seconds, try the second model, then `lib/ai/local-index.ts`.

Each answer says what it is based on: the site's records, general knowledge, or both. The page renders replies as text with a small safe subset of formatting and never as HTML. The model cannot run code or act on the page.

**Models.** `gemini-3.5-flash-lite`, then `gemini-3.6-flash`. On 27 December 2026 the first answered in about 1 to 2.5 seconds; the second was often overloaded. Set `GEMINI_MODEL` (one or two names, separated by a comma) to change them.

### Abuse protection

| Limit | Default | Variable |
| --- | --- | --- |
| Per visitor, per minute | 6 | `CHAT_RATE_LIMIT_PER_MINUTE` |
| Per visitor, per hour | 40 | `CHAT_RATE_LIMIT_PER_HOUR` |
| Everyone, per hour | 300 | `CHAT_GLOBAL_LIMIT_PER_HOUR` |

**These counters live in the memory of one server instance.** On a single Node server they are exact. On Vercel, each instance counts separately and a restart clears them, and someone who can forge forwarding headers can avoid the per-visitor limits. No shared store is configured for this project, so for a hard limit:

1. Set a spending or quota cap on the Gemini key. This is the only real guarantee.
2. Add a rate-limit rule for `/api/chat` in the Vercel Firewall, or
3. Replace the `Map` in `lib/rate-limit.ts` with a shared store. `consume()` is the only function to change; it would become async.

## Security

- The Gemini key is read only on the server. Questions and answers are not logged. When a model call fails, only its name and status code are.
- Headers are set in `next.config.ts`: a content security policy, no framing by other sites, no MIME sniffing, and no camera, microphone, location or payment access.
- **Known trade-off:** the policy allows inline scripts. Pages are static, so they cannot carry a per-request nonce, and Next.js needs inline scripts to start. The site never inserts HTML from users or the model.
- Project previews run in sandboxed frames, as described under Project studios. The only outside site allowed in a frame is the Rovado store.
- The contact form reports success only when Formspree accepts the message. A failure keeps the text. The endpoint is public by design.
- There is no analytics or tracking. The browser stores only theme, quality, reduced motion, and whether the entrance has played.

## Accessibility

- Everything in the 3D is also text or a control in the page, in reading order.
- Overlays use the native `<dialog>`, which provides the focus trap, Escape and focus return. The desktop assistant is a side panel that leaves the page usable.
- Reduced motion, from the system or the settings, stops the loop, smooth scrolling and the entrance. Scenes still draw once per change.
- Labels stop drifting while a pointer or keyboard focus is on them.

## Performance

Measured 27 December 2026 on one Windows desktop with a GPU: production build, local server, headless Chromium. These are lab numbers. Real phones and networks will differ.

| Page | Main content visible | Layout shift | Slowest of a few interactions |
| --- | --- | --- | --- |
| Home, desktop | 0.5 s | 0.002 | 48 ms |
| Home, phone profile | 1.7 s | 0.02 | 200 ms |
| 3D profile, desktop | 0.3 s | 0.002 | 56 ms |
| 3D profile, phone profile | 1.8 s | 0.01 | 176 ms |
| Guided storefront, phone profile | 1.3 s | 0 | 136 ms |
| Search studio, phone profile | 1.2 s | 0 | 176 ms |

The phone profile slows the processor 4 times and uses 1.6 Mbps with 150 ms latency. Each value is the median of three runs. Single slower interactions of 0.3 to 1 second do occur while a page is still starting on the phone profile.

Frames in Cinematic at 1440×900 took 14.4 ms at the median and 15.2 ms at the 95th percentile on the homepage, the 3D profile and the search studio. No real phone has been tested.

What keeps it quick:

- Hero text is visible in the first frame. It slides but never fades in.
- Sections below the fold skip layout until the page is idle (`.defer`, `showDeferred`). Any interaction lays them out at once, so jumps land in the right place.
- Fonts are subsets: 79 KB for all three.
- A studio keeps a screen of space until its demo has been measured, so nothing jumps while it loads. A test checks this on every studio.

To change a font subset, start from the full variable font, keep the Latin range and these axes: Archivo weight 500–750 and width 106–112, Geist weight 400–700, Geist Mono weight 400–600.

## Known limits

- On slow phones, some interactions during the first seconds take longer than the 200 ms goal.
- Rate limiting is per server instance, as explained above.
- Only Chromium has been tested automatically. Safari and Firefox have not been checked.
- No screen reader has been used on the site. Roles, names, focus and keyboard use are tested.
- The portrait is a photograph on a flat plane with depth effects around it. It is not a 3D scan.
