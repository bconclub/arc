---
name: editr
description: BCON's video studio method (EDITR). Use before making, planning, editing, fixing or delivering any video, reel, ad, launch film, story film, documentary, explainer, AI Wrap, event recap, LinkedIn film, motion graphic or static ad for any brand (Genie Assure, PROXe, Windchasers, ZenSquare, Scafell, forward slash, Laptop Store, Calvary, clients). Also use when Z sends a reference reel or a storyboard, asks for stills, motion, voiceover, music, lip-sync, captions, a grade, a cost, a version, or says "EDITR". Holds the founder's hard rules, the pipeline (copy → stills → animatic → motion → voice → music → edit → QA → board/Drive), real model prices in credits, format playbooks, and maps into ARC docs/studio/learning where every lesson lives.
---

# EDITR: how BCON makes videos

Z (the founder) judges every film by eye and ear. We cannot hear, and guesses about taste have been wrong many
times. Work from these rules and the ARC learnings, not instinct.

**Source of truth:** ARC `C:\dev\builds\ARC\docs\studio\learning\` (README.md, 01-07, and the thread folders
editr-main, proxe-editor, social-editr, linkedin-editr). This skill is the short form plus a map. Where sources
disagree, the newest dated founder word wins (section 7 lists the known conflicts and how they resolve).
Detail files next to this one:
- `references/craft.md`: stills, motion, voice, music, edit and QA detail and tool quirks.
- `references/formats.md`: playbooks per content type.
- `references/motion-design.md`: code-made films and motion graphics.
- `references/brands.md`: per-brand rules.
- `references/pitfalls.md`: ffmpeg, render, ComfyUI and browser traps.
- `references/sound-and-transitions.md`: THE STANDARD for sound layers, transitions and cliffhangers, with the checks to
  run before Z sees a cut (25 Dec 2026). Read it before any edit.
- `references/toolkit.md`: what is installed on this PC (EDITR kit for shots, beats, stems and loudness; Lottie; Blender;
  Remotion skills) and where videos get moved (D:).

---

## 0. Before anything (every job)
1. **Read the plan and the brand's history.** Read the spec or task file and its latest log, the brand's founder
   feedback, and EDITR `LEARNINGS.md` plus README "Render budget". Then open the **last film Z accepted** for this brand
   and build from its code and parts: voices, captions, grade, proof and checks screens, end page, music style,
   tagline. Never rebuild an approved part. (Scafell's flat tiles were rejected, then rebuilt, because nobody checked.)
2. **A reference or storyboard Z sends is an example, not a shot list.** Find why it works and rebuild that mechanic
   around our product's truth. Never copy it one to one, and never restyle approved parts to match it. For a
   technique reel, ask which option in it he means. (`02-references.md`)
3. **Copy first.** Write from the brand's real facts and ARC GTM (`docs/gtm/learning`); run `/writer`. Source every
   real-world fact: quote it, date it, name who said it, or cut it. No invented numbers, claims or prices. Check what
   each price covers before it reaches an end card.
4. **Say which agent owns the job.** Start Studio on localhost:4401 first and keep `now.json` current (`now.py`,
   `log.py`). The Episodes Hub runs on :4460.
5. **A missing video is on D:.** A cleanup moves .mp4 files from C: to `D:\Videos-from-C\<same path>`. Look there
   before rebuilding, and never deploy a site whose videos may have been moved (use the site's deploy script).
6. **Measure, don't guess, sound and pace.** We cannot hear. Run the EDITR kit (`shots`, `beats`, `energy`, `stems`, `lufs`) on
   references and on our own mixes (references/toolkit.md).
7. **Check balances before promising:** ComfyUI `/billing/balance`, and ElevenLabs credits.
8. **Say the intent back in one line** if the ask is unclear, then finish end to end without "OK to proceed?" stops,
   within budget. Every option you offer must already be built and watchable.

## 1. Hard rules (never break)
- **Tool per asset:** images ONLY ChatGPT; video ONLY ComfyUI Cloud; ElevenLabs ONLY voiceover and music (no SFX, no
  images, no video there). If a tool needs a sign-in, stop and ask Z. Code-rendered animation is ours and allowed.
- **Browser:** Claude in Chrome on the **BCON Club** profile only (deviceId f28429cc-f693-4ada-abe8-6d15eb10f7d7).
  Open your own tab and chat; never touch one Z is typing in. Never type credentials, never buy credits or plans.
  Never play audio aloud (mute video at once). On Instagram, look only; never view a client's Stories.
- **Budget:** $5-8 of paid generation per video (211 credits = $1). Before every paid run state the cost; after, report
  "Comfy credits left". Over $8 needs Z's yes with the number. Give costs in **credits** as well as dollars.
- **Stills first, cheapest test first:** stills approved or clearly in direction before motion; motion tested at the
  model's cheapest setting, one job at a time, on a 4 fps strip; never re-roll blind. When Z says 1080p, that means
  every clip (list shot × resolution × cost first).
- **No trial, test or stand-in images** in any delivered video.
- **Frame 1 = thumbnail:** frame 0 is the most exciting frame plus the title; never black or a fade. Check frame 0 on
  every export. Nothing on faces: map face positions (`scripts/faces.py`) before placing any text.
- **Fix only what Z named,** from the version he liked. A peer session's relay is not Z's words.
- **Music is auditioned by Z first:** options levelled to the same loudness, then mix only his pick.
- **Lip-sync on dialogue is required.** Never drop it to save money on your own. Ask, or include it.
- **Clients:** never contact them. No real client names, numbers or voices on camera unless cleared in writing. Never
  AI-generate a client's pack, logo or lettering: lay real files on top. Famous-brand concepts carry "AI concept ad.
  Not affiliated with or endorsed by <brand>."
- **House style:** Montserrat only (ExtraBold for accents), no cursive, no drop shadows, **no scrims or gradients
  behind captions** (crisp ink pills instead), no em dashes, no exclamation marks in body copy. Post copy is lowercase,
  one thought per line, no hashtags, no emojis. Ordinary real-looking Bengaluru people, never model-pretty.
- **ARC is public:** never put third-party previews or prompts in it.

## 2. The pipeline (detail in references/craft.md)
1. **Copy and script.** Script options while the story is still moving. Words per second: about 2.4 for VO, 180-190
   per minute for talking heads.
2. **Stills (ChatGPT).** Use A-F prompt blocks (format, product truth, look, cast, shot, avoid). Named camera, ONE
   motivated light, real texture. Never "cinematic", "8K", mist or a golden grade. One photo per message (boards are
   assembled in PIL). Attach the approved face or vehicle every time. Check at full size: hands, arms, heads,
   eye-lines, physics, scale, phones (screen lit plain white, real UI warped on in code). If an image fails the same
   way twice, **change the shot, not the wording**. Premium brands need clean, premium settings; realism comes from
   the camera, the person and the light, not a shabby room.
3. **$0 animatic first:** stills with slow pushes, voice, music, captions and end card. Z judges the story here.
4. **Motion (ComfyUI).** Every delivered scene moves. Use first and last frames for exact end states. Prompt one small
   natural action, one slow camera move, "light stays steady", "same person, same room". Prices are in section 3.
5. **Voice (ElevenLabs, Eleven v4).** Regional films use the approved film's voices; English lines use "English ·
   Indian" voices; founder reels use Z's clone "Z". Type your own tags (Auto-tag adds coughs and capitals). Write
   numbers as words and names as they are said. Splice fixes into the liked take; don't re-record. Listen for
   homophones and names the voice can't say. Re-transcribe the delivered file as the check.
6. **Sound is layers, not voice + music** (references/sound-and-transitions.md). Every film has: the voice in its room
   (never stripped to digital silence), a quiet bed per location that changes on the picture cut, a few real sounds
   with a visible cause, one or two swells that lead INTO a line or cut and end before it, and music that is not wall
   to wall (it drops out so a line lands alone, and returns). Up to five different kinds of sound at once, never three
   of the same kind in a second: stacked whoosh + click + thump is the "90s game" sound. Voices on top (voices -16 LUFS,
   master -14, true peak -1.5). Music from ElevenLabs Music, auditioned by Z; real sounds recorded or CC0, never from
   ElevenLabs. Until Z approves a layered pass by ear, send A = clean and B = layered.
7. **Edit.** Watch and measure the references all the way through first (`layers.py`, `shots`, `beats`); one frame of a
   reference tells you nothing. The voice carries the cut: cut mid-sentence or pre-lap the next line, never in a silent
   hole; tighten holes to a breath. One transition language per film, made from real movement, exit answered by entry;
   no digital blur smear as glue. Show each named thing on its word (cutaway or graphic). Cuts on the beat for the whole
   film. Open on one question, answer it near the end, cut on the question, face before the reveal. Captions match the
   approved film's style; two text moments per ad; safe zones top ~14% and bottom ~35% clear, x < ~930. Grade from the
   approved film, on live action only. End card held 3-4 s. Ads are hook + meat + CTA modules.
8. **QA.** Run the checks table in references/sound-and-transitions.md section 5. Frame every 1 s, every 0.3 s around fixes, and each shot's first frame at full size. Check frame 0 and the
   end frame. Transcribe the final mix. Check picture vs audio duration, stereo 48 kHz, loudness and peaks. Check every
   text against its source.
9. **Deliver.** Put the version on everything: `<Brand>_<Story>_<Lang>_<v>.mp4`, `VERSIONS.md` in the brand folder,
   the version in every message. Client boards (e.g. kyc.genieassure.com/ads) update on every version without asking,
   are verified live, and show no tool names. Drive goes to Content 2026 (Brand/Type), with a row in the Video Library
   (`VIDEO-LIBRARY.md` if no Sheets access), and old versions trashed. Size limits: Meta agent 10 MB (2-pass ~9.5 MB),
   Drive connector ~7 MB, SendUserFile 30 MB. Z is often on his phone: send files, keep messages short, end on one
   clear choice.

## 3. Motion models and real prices (credits; live from `/object_info` price_badge, spend from `/billing/events`)
| Model | Clip | Credits |
|---|---|---|
| Kling 2.5 Turbo pro (only setting) | 1080p 5 s | **74** |
| Kling 3 (std / pro) | 720p / 1080p 5 s | 89 / 118 |
| MiniMax Hailuo | 768p / 1080p 6 s | 59 / 103 |
| Seedance 2.5 Flash | 720p 4 s | 185 |
| Seedance 2.5 | 1080p 4 s | 693 |
| Seedance 2.5 with reference audio (re-performs our line) | 720p 4 s | 282 |
| Kling Lip Sync (video + our audio) | per clip | about 21 |
| OmniHuman 2.0 | per second | about 21 |
- Kling 2.5 Turbo's only setting is 1080p, and at 74 credits it is the cheapest test there is, so its test is its
  final. This does not change the "cheapest first" rule; it satisfies it. (Genie, 15 Dec)
- **Lip-sync:** Kling Lip Sync on our Kling clip worked for Genie (Dec, about 21 credits, Kannada and Hindi with
  `en`). Kling 3 lip-sync was rejected on faces carrying a whole line (PROXe, Oct). Kling Avatar Pro on a front-facing
  still fixed SecondSpring. Seedance ref-audio re-speaks the line at its own pace: keep its audio. Check every sync by
  eye on a mouth crop.
- Kling 3 reframes wider and pushes in: open with "Locked-off tripod shot, the camera does not move". Group shots lose
  a person after about 4 s. The last second of a Kling 2.5 clip can drift.
- A whole story film in Kling 2.5 costs about 666 credits (9 clips). The same film in Seedance 1080p costs about 6,200.

## 4. Motion design (references/motion-design.md)
Motion graphics, meaning launch films, promos, feature reveals, kinetic type, stings, explainers, app films, and code
built proof or end screens, go through the **/motionmaxxing** skill. It owns the idea-first method, measured curves and
review gates. Remotion work (all PROXe) follows /remotion-best-practices. Exact 3D (logos, products, car parts) can be built in Blender
and Lottie animations play inside our pages (references/toolkit.md). This skill still owns brand rules, copy, voice, music,
versions and delivery. Mixed films are cut here: AI footage from section 2, screens from /motionmaxxing. Every
motion-design job writes its lessons into ARC, and lasting rules come back here, so the craft keeps improving (Z, 22 Dec).

## 5. Formats (references/formats.md)
Story films (Genie), founder talking-head reels, documentaries, AI Wrap / Today in AI, breaking-news montages, PROXe
UK UGC ads, PROXe app ads, LinkedIn launch films, social reels and trend-jacks, event recaps, client moodboards,
text-led event ads, client-footage edits, static posters. Final statics are made whole in ChatGPT; code layouts are
sketches only.

## 6. Brands (references/brands.md)
Read the brand file and memory notes first. Genie Assure: always "Genie Assure", no price, the KYC film is the spec.
PROXe: "Never miss a lead again", scale businesses only, `/proxe-ads`. Windchasers: real trainers in uniform. forward
slash: lowercase, positive first, numbers shown not read.

## 7. Known conflicts and how they resolve (newest founder word wins)
- **SFX:** none until a researched pass is approved (17 Nov). This overrides the older "SFX in every video" (10 Nov) in
  CLAUDE.md and editr-main/house-rules. The one exception is a scratch already in an approved film.
- **Music switches:** the default is one track, untouched (1 Nov). Genie story films use bed, scratch and brand track
  because the approved KYC film does (15 Dec). Follow the approved film for that brand.
- **Caption backing:** no scrims (17 Nov), not the "soft scrim is fine" of 14 Nov.
- **True peak:** -1.5 dB with a limiter (AAC adds up to 3 dB).
- **Drive:** Content 2026 (Brand/Type), not the older Brands/<Brand>.
- **Browser:** BCON Club f28429cc, not the older "BCON EDITR" 371f3d63 note in editr-main/tools.md.
- **AI Wrap voice:** Z's clone (17 Nov), not the earlier designed host.
- **Scafell:** "AI systems for UK businesses" (17 Nov) overrides "don't say UK" (3 Nov).

## 8. Keep it current (every job)
- When Z corrects anything, add his words and the change to the matching ARC founder-feedback file, move the rule
  into the right ARC file, and commit and push ARC unasked. If it is a hard rule, add it here too.
- Say plainly what you could not do or check. We cannot hear; native-language lines need a native check.
