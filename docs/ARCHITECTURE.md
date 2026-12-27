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

**Adding a scene:** write a `SceneFactory` in `scenes/`, add its state type to `states.ts` and its loader to `index.ts`, then render `<Stage scene="…" state={…} still={…}>`. Always give it a `still`.

### Quality

| Level | Particles | Resolution cap | Materials |
| --- | --- | --- | --- |
| Cinematic | 14,000 | 2x | Clearcoat and thin-film colour |
| Balanced | 5,000 | 1.5x | Standard metal, simpler curves |
| Lite | none | none | Still drawings, no WebGL |

*Automatic* starts at Cinematic, or at Balanced on phones and modest hardware. It uses still drawings with data saver on, without WebGL 2, or when the browser renders in software. It watches frame time and lowers resolution, then the level, then turns 3D off. A level the visitor picks is respected.

If the WebGL context is lost, the still drawings return until the browser restores it.

## The assistant

`POST /api/chat` takes up to eight turns and an optional context (a project or a lab topic).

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
- Project previews run in sandboxed frames. The static one gets no access to this site's origin.
- The contact form reports success only when Formspree accepts the message. A failure keeps the text. The endpoint is public by design.
- There is no analytics or tracking. The browser stores only theme, quality, reduced motion, and whether the entrance has played.

## Accessibility

- Everything in the 3D is also text or a control in the page, in reading order.
- Overlays use the native `<dialog>`, which provides the focus trap, Escape and focus return. The desktop assistant is a side panel that leaves the page usable.
- Reduced motion, from the system or the settings, stops the loop, smooth scrolling and the entrance. Scenes still draw once per change.
- Labels stop drifting while a pointer or keyboard focus is on them.

## Performance

Measured 27 December 2026 on one Windows desktop with a GPU: production build, local server, headless Chromium. These are lab numbers. Real phones and networks will differ.

| Homepage | Desktop | Phone profile (4x CPU slowdown, 1.6 Mbps, 150 ms latency) |
| --- | --- | --- |
| Largest Contentful Paint | 0.3 s | 1.8 s |
| Layout shift | 0.002 | 0.02 |
| Slowest of a few interactions | 56 ms | 224 ms |

Frames in Cinematic at 1440×900 took 13 to 15 ms at the median across the hero, architecture, skills and projects. No real phone has been tested.

What keeps it quick:

- Hero text is visible in the first frame. It slides but never fades in.
- Sections below the fold skip layout until the page is idle (`.defer`, `showDeferred`). Any interaction lays them out at once, so jumps land in the right place.
- Fonts are subsets: 79 KB for all three.

To change a font subset, start from the full variable font, keep the Latin range and these axes: Archivo weight 500–750 and width 106–112, Geist weight 400–700, Geist Mono weight 400–600.

## Known limits

- On slow phones, some interactions during the first seconds take longer than the 200 ms goal.
- Rate limiting is per server instance, as explained above.
- Only Chromium has been tested automatically. Safari and Firefox have not been checked.
- No screen reader has been used on the site. Roles, names, focus and keyboard use are tested.
- The portrait is a photograph on a flat plane with depth effects around it. It is not a 3D scan.
