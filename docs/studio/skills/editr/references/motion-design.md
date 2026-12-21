# Motion design: code-made films and motion graphics
Motion-graphics jobs run through the /motionmaxxing skill. This file holds what our own films taught us. Sources:
social-editr/code-films, editr-main/code-made-app-films, motion, today-in-ai, proxe-editor/brand-reuse,
linkedin-editr/pipeline-and-tools, and EDITR `content/social/SKILL-UPGRADE-code-films.md`.

## Purity and pipeline
- Every frame is computed from `t` alone (`window.__seek(t)`). No CSS transitions, timers, `Date.now()` or unseeded
  random. Load all fonts before `seek(0)`. Particles get closed-form paths.
- Workflow:
  1. Storyboard 6-8 shots.
  2. Set beat-grid timing.
  3. Use named curves (snap, overshoot, spring); nothing just fades.
  4. Put the hero moment at 60-75% of the film.
  5. Keep text up for at least letters/15 + 1.5 s.
  6. Make a contact sheet before the full render.
- Render at 60 fps, then `tmix` down to 30 with grain added in ffmpeg. Renderer: EDITR `film/render.mjs` or
  `social/mods/render.mjs` (puppeteer, W/H env).

## What reads as premium
- One object changing shape (leave a ghost of the start state), a stagger by a beat, something small alive in
  every hold.
- Springs for UI. Typing only inside input boxes.
- Build the first 10 s in two or three styles and pick one. Every on-screen number traces to a source or is labelled
  "example".

## What gets rejected
- "A card is showing a message." A panel where something travels, fills, types or draws is animation.
- Flat stamped tiles, near-white empty scenes, a grey floor with a hard horizon.
- What works instead: a tinted brand ground with UI filling about 80% of the frame.

## 3D
- three.js with the real logo's SVG paths extruded, one unbroken camera move, low-key light that lifts on the music
  hit.
- Hardware WebGL flags `--use-angle=d3d11 --ignore-gpu-blocklist`. Spotlight intensity 0.5-1.5.
- `setViewOffset` gives the type its own half of the frame.
- Move tiles in motion, then swap to the true logo paths once assembled.

## Real footage inside code
- Cut clips to frames and draw them to a canvas, or use all-intra video with an async seek.
- Overlays as transparent `qtrle` .mov. One page serves two aspects via `?ar=`.

## Remotion (all PROXe work)
- Reuse the V1 pieces. Render with `--gl=angle`, always rebundle, one `<Sequence>` per cut.
- 720p drafts with `--scale 0.6666666666666666`. Voice-reactive light smoothed over about 0.4 s.

## Do not
- Don't install lemo-opuscar. Never use ClaudeAnimationBase's Clawd in client work.

## Libraries worth knowing (from Z's link, 22 Dec 2026: Aymen's "14 repos for motion design")
| Repo | Verdict for us |
|---|---|
| remotion-dev/skills | High: Remotion's official agent skills; we use Remotion for PROXe (install only with Z's yes) |
| airbnb/lottie-web | High: seekable After Effects / Lottie icons, ticks and badges inside our seek(t) pages |
| ManimCommunity/manim | Medium: maths, charts and number explainers (AI Wrap, growth charts) |
| motiondivision/motion | Low to medium: springs inside React / Remotion |
| motion-canvas | Low: overlaps our seek(t) renderer |
| juliangarnier/anime, CreateJS/TweenJS, jeremyckahn/shifty, franciscop/ola | Low: GSAP covers these |
| lume/lume | Low: 3D HTML, maybe for 3D logo moments |
| konvajs/konva, jonobr1/two.js | Low: 2D canvas and vector drawing |
| mattdesl/gifenc | Low: GIF export |
| flohoeller/affectui | Not motion: an AI-chat UI kit (in the web-design-patterns skill) |

## Keep improving
After every motion-design job, write what worked and what Z rejected into ARC
(`editr-main/code-made-app-films.md` or a new file) and add lasting rules here.
