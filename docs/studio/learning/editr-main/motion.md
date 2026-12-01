# Motion: animating stills in ComfyUI Cloud

## Models and real prices (from ComfyUI `/billing/events`, 211 credits = $1)
| Model | Test setting | Price | Use it for |
|---|---|---|---|
| **Kling 3.0** (`KlingVideoNode`, model `kling-v3`) | 720p (std tier), 5s, 9:16, audio off | $0.084/s = **$0.42 per 5s** | Default for people and gentle moves. 1080p is the pro tier ($0.56/5s). |
| MiniMax Hailuo 02 | 768P, 6s | ~$0.23-0.28 | Cheapest tests; can morph faces in close-ups (never ship that) |
| Seedance 2.5 | 480p 5s | ~$0.59-0.74 (720p $1.67) | Thick/oozy textures Kling can't hold |
| Kling Avatar (pro) | still + audio | ~$1 per short line | Lip-sync from a front-facing still (SecondSpring opening) |
| Kling Lip Sync (audio to video) | 720p | ~$0.07 per 5s | Cheap lip-sync on real footage; en/zh only, weak on wide shots |

`KlingImage2VideoNode` now only offers v2.5-turbo pro: don't use it for tests. `KlingVideoNode` also lists
`kling-3.0-turbo` (price not checked yet).

## KlingVideoNode settings that work
`multi_shot` disabled · `multi_shot.prompt` (max ~512 chars) · `multi_shot.negative_prompt` · `multi_shot.duration` 5 ·
`generate_audio` false · `model` kling-v3 · `model.resolution` 720p · `model.aspect_ratio` 9:16 · `seed` fixed
(e.g. 20261024) with `control_after_generate` fixed. Graph: LoadImage → KlingVideoNode(start_frame) → SaveVideo.
Output: 720x1280, 24 fps, 121 frames (5.04s). One run takes about 2-4 minutes.

## Prompts that got 6/6 first takes (ZenSquare)
Pattern: **one small natural action + one slow camera move + "light stays steady" + "same person, same room"**.
- Study close-up: "She stays at her desk, eyes on the laptop just out of frame, slowly lowers the pen from her lip and
  nods slightly as she understands, then glances down to write. Very slow push-in. Soft evening window light from the
  left stays steady, the curtain moves gently."
- Over the shoulder: "On the laptop screen the tutor keeps explaining, gesturing toward the maths on her whiteboard...
  The girl writes in her notebook, then glances up at the screen. Camera almost static with a very slow push."
- Parent: "leans on the doorframe, slowly lifts the steel tumbler and takes a small sip of tea, lowers it and smiles
  softly... Camera static with slight natural handheld breathing."
- Walk: "walks forward along the stone path... books held against her chest, tote bag swinging slightly, ponytail
  moving with each step... Camera tracks backward at her walking pace, low angle, sun behind her."
- Negative for all: "morphing face, changing identity, different person, warped hands, extra fingers, readable text,
  letters, logos, flicker, fast camera move, sudden zoom, new people appearing, cartoon, CGI, plastic skin, blur".

## Checking a take
- Strip at 4 fps: `ffmpeg -i clip.mp4 -vf "fps=4,scale=144:-1,tile=10x2" -frames:v 1 strip.jpg`. Look at faces, hands,
  props (phones, pens), text on screens, and whether the action reads.
- Accept a take with a flawed part by **using only the good seconds**: ZenSquare k2 (a pen flip in the first second →
  used from 1.25s), k5 (her look-up read wistful, not proud → used 0-3.6s). Cheaper than a re-roll.
- If a take fails, change the prompt or the still, say why, then re-run. Never re-roll the same thing blind.

## Lip-sync (SecondSpring)
- The first-shot lip-sync was rejected twice. What fixed it: a new **front-facing** close-up still from ChatGPT, animated
  with **Kling Avatar Pro** (still + the line's audio). Mouth/speech match went from ~0 to clearly in sync.
- Don't start the narrator over a face that is talking; end the talking shot, then start the narration (0.2s gap).
- Kling Lip Sync on wide shots and non-English audio is poor; Kling Lip Sync needs audio of at least 2s (pad with silence).

## Spend log format (in the spec)
`2026-10-24 · k1 study (f1) · kling-v3 720p std 9:16 5s seed 20261024 · $0.42 · total $0.42 · accepted · left $34.05`

## Short logo motion film, no people (Scafell Partners, 2026-11-03)
Founder asked for a 10-second motion animation instead of a live-action launch film. Built with the code-film method (see `../social-editr/code-films.md`): one canvas page, every frame a pure function of t, `social/mods/render.mjs` at 60 fps (10 s renders in about 35 s), then `tmix` to 30 fps with light grain. Paid video spend $0.
- **Music first, then cut to it.** Two 10 s ElevenLabs tracks at a stated BPM cost 300 credits. A small onset script gives the real grid and the biggest hit; put the hero moment on that hit. The asked-for "two-beat silence" did not come through, and both tracks' audio dies by about 8.5 s, so the logo lands on the last hit and holds over the tail.
- **Use the real logo paths** from the SVG. Animate four rounded squares to the logo's exact coordinates, then swap to the real path on the hit, so nothing is AI-drawn and there is no jump.
- **Contact sheets caught what a full render would have wasted:** corners of grid tiles peeking round a big tile (fix: ink plate behind it), a payoff grid hidden by the last tile, and type colliding with falling tiles.

The flat tile version above was rejected. What replaced it:
- **Start from what the brand does, not from its copy.** Scafell connects a business into one system, and its site calls that One loop. The film became one pulse of light running through that loop.
- **Premium in code:** three.js r180 with the logo SVG paths extruded, a long lens, one unbroken camera move with no cuts, low-key light that only comes up on the music's hit, restrained type in masked reveals. `content/scafell/motion/scene.html`.
- **Hardware WebGL matters:** launch Chrome with `--use-angle=d3d11 --ignore-gpu-blocklist`. Depth of field and bloom at 1080x1920 render 600 frames in under 40 s.
- **Traps:** with `decay 0` a spot light blows out white surfaces, so keep intensity near 0.5 to 1.5. A text band across the middle looks like a bar: use a scrim from mid-frame to the bottom and shift the view up with `setViewOffset`. Turn bloom off once the logo settles so it ends crisp.
- **Choosing where a track starts:** ElevenLabs' big hit came at 9 s of 11 s, so starting 1.05 s in put it on the film's 8 s and let the chord ring to the end. No edit to the track itself.


## Event promo from stills + real footage (Windchasers Aviators Meetup, 2026-11-15, $2.10)
- Mix the brand's real footage (uniform, sim, first solo, Cessna) for "who you'll meet" with four ChatGPT stills of the
  event itself (table, arrival, breakfast, group), made in ONE ChatGPT chat ("same cafe, same light, same people").
- Kling v3 720p std often **reframes wider in the first frame and pushes in**, and in group shots a foreground person
  may lean in and block the table. Fix that worked first time: start the prompt "Locked-off tripod shot, the camera does
  not move or zoom. Everyone stays seated in their place", name who moves, say the foreground people stay still, and add
  "person leaning into frame, blocking the table, camera push, zoom out, reframing" to the negative.
- Group shots can lose a person late in the take (identity drift after ~4 s): check the last second at full size and
  use only the clean seconds, stretched up to ~1.2x.
- Edit-script trap: when cueing cuts from Whisper word times, a common word ("the") matches the first occurrence. Pick
  the nth occurrence explicitly for the cue you mean.


## Motion Graphics Skill Pack (charlie947/motion-graphics-skills, MIT, read 2026-12-02)
Markdown-only skills (no code), same method as ours: one HTML file, `window.seek(t)`, frames to MP4. Rules worth keeping:
- **Premium = one object changing shape** (button to player, card to workspace, bars to line, dots to logo). A fade from
  one picture to the next looks cheap. Leave a faint ghost of the start state so the eye follows the change.
- **Stagger by a beat** (rows, letters, cards each start a fraction later); everything moving together reads as a slide.
- **Something small stays alive in every hold** (cursor, progress tick, second wave of light).
- **Springs, not tweens** for UI that opens and closes; compute motion from film start so a re-open continues from where it is.
- **Typing only inside the product's input box**, never typewriter headlines. Glass UI panels with soft depth for product surfaces.
- **Build the first 10 s in two or three styles, pick one, then build the rest.** No two beats share a layout.
- **Every number on screen traces to a source**; sample numbers carry an "example" label on the frame.
- Load fonts before `seek(0)` (frame 0 can paint in a fallback font). CTA holds 3 s or more.
- Their 16 effect recipes (skills/motion-effects/references/effects.md): button to player, search to results, card to
  workspace, tabs to panels, chart morph, dashboard zoom, spring stack, magnetic dock, masked type, elastic type, text to
  layout, image reveal, perspective shift, glass focus, flowing paths, particle logo. 8 s loop: move 0-2.2, hold to 6.6, return by 8.
- PROXe brand film v03 plan from it: card-to-workspace (lead card opens into the Dialer), dashboard zoom (one KPI lifts
  out of Team), flowing paths (channels into one list), particle logo end card, glass panels.
