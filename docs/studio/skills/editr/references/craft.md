# Craft detail: stills, motion, voice, music, edit, QA
Sources: ARC docs/studio/learning (file named in brackets). Read the source for the full story.

## Stills (ChatGPT)
- Use the A-F blocks from `docs/studio/storyboard-prompting.md`: format, product truth, look, cast, shot, avoid.
  Every frame needs shot size + angle + lens + action + light. Lenses: 24-35 mm for place, 50 mm for people,
  85 mm for faces, 100 mm macro. [03-stills]
- **Look:** "real candid photograph, not a render", a named camera (iPhone 15 Pro or 35 mm Portra 400), ONE
  motivated light, true colour, real texture. An unedited colleague's iPhone photo, slightly cool, deep focus, a
  little off-level, is what passes. [03-stills]
- **Product truth:** geometry and size in cm, from real photos or the client's own words only. No invented
  packaging, labels or logos. [03-stills]
- **Vehicles and real things:** exact geometry, the approved still attached ("use exactly THIS auto"), checked
  zoomed in. [03-stills]
- **Physics:** real scale, grounded motion; people and loose things move with the vehicle. The product never
  changes size between frames. [03-stills]
- **Faces:** attach the approved face photo every time. For the founder, attach both anchor sheets every time and
  change outfits by editing an anchor (crop outfit references below the chin). Chest-up holds up; tight close-ups
  crinkle the skin. [editr-main/stills-and-realism]
- **Hands:** say what each hand does, plus "exactly two arms and two hands, nothing stacked". Avoid a selfie arm
  crossing a gesturing hand. [proxe-editor/stills-realism]
- **Phones:** ask for a "screen lit plain white", then render the real UI in code and warp it on (`screen_in.py`)
  before motion. Every phone shows a screen. [proxe-editor/stills-realism]
- **Things to say no to:** "no logo on the laptop", "no crests". No doors. Crop out stranger faces at the edge of
  food close-ups. Scan for real brand names the model sneaks in. Brand colour lives in the world (walls, cloth,
  props), not as graphics. [stills-and-realism, 03-stills]
- **Prettiness reads as AI, but the business must look good.** Premium settings, ordinary people.
  [proxe-editor/motion-and-lipsync]
- **ChatGPT mechanics:**
  - Clear the composer first (old drafts merge in).
  - Write the prompt as one paragraph (a newline sends early).
  - Download through the share icon, then Download. Files land as `.tmp` and vanish, so copy them at once and
    match by byte size.
  - Pad 941x1672 to 1080x1920. Use one photo per message.
  [06-tools, editr-main/tools]
- **Text in images:** check every word letter by letter; leave space for the real logo and lay it on in the edit.
  [03-stills]
- **Fail twice, change the shot.** Genie's axle came out with a see-through tyre twice, so it became a wheel-rock test.
  [editr-main/genie-assure-story-films]

## Motion (ComfyUI Cloud)
- Animate approved keyframes first frame to last frame. Short moves between real keyframes beat one long move. Keep
  the subject facing the same way. Never `minterpolate`. [04-motion-and-cost]
- **Prompts that got 6 of 6 first takes:** one small natural action, one slow camera move, "light stays steady",
  "same person, same room", and the standard negative list. [editr-main/motion]
- Kling 3 reframes wider and pushes in. Open the prompt with "Locked-off tripod shot, the camera does not move" and
  put reframing words in the negative. [motion]
- Group shots lose a person after about 4 s. Use only the clean seconds, slowed up to about 1.2x. [motion]
- **Lip-sync:**
  - Seedance ref-audio re-speaks the line at its own pace, so keep its audio or run it through Voice Changer.
    Feeding the approved voice as `reference_audios` keeps one voice across shots. Generated audio roughly
    doubles the price. [proxe-editor/motion-and-lipsync]
  - Kling Avatar Pro on a front-facing still fixed SecondSpring; don't start a narrator over a talking face. [motion]
  - Kling Lip Sync: video 2-10 s with the face visible, audio under 5 MB; pad short lines with silence to 2 s.
    [genie-assure-story-films]
- **The cheapest test of an ad idea needs no video model:** stills, coded screens, captions and music. [LEARNINGS]
- **ComfyUI mechanics:**
  - Upload by injecting a file input, filling it with `file_upload` (10 MB per call), then POST `/upload/image`.
    A page `fetch` to localhost is blocked.
  - Queue with `app.loadApiJson` + `app.queuePrompt(0,1)`. Never use `queuePrompt(-1)`.
  - Read results from the `executed` event or `/api/history_v2`; download through `/view`.
  - Dynamic combos in API JSON look like `'format.codec':'auto'`.
  - Poll in chunks of 40 s or less (longer page scripts time out).
  - Open a new blank workflow; never clear someone else's.
  [04, proxe-editor/motion-and-lipsync, editr-main/tools, genie]
- **ComfyUI warning signs:** cancels don't always stick, so re-read `/queue`. A silent 0/0 queue means a 402 (no
  credits). "Update payment to run" means the payment method failed; tell Z. [04, editr-main/tools]

## Voice (ElevenLabs Eleven v4)
- Auto-tag adds `[clears throat]`, `[sighs]`, "!" and capitals. Type your own tags (`[calm]`, `[short pause]`,
  `[energetic]`). [code-made-app-films, today-in-ai]
- About 2.4 words per second. Write numbers as words and brand names as they are said ("Proxy", "Beacon Club").
  [sound, founder-feedback 17 Nov]
- **Fixing a line:** splice the new line into the liked take at a pause, or cut the unwanted word on its silences.
  `tighten.py` shortens pauses; `atempo` goes up to about 1.12 per line. [proxe-editor/voice-and-sound, today-in-ai]
- **Cutting lines:** cut each one from 0.25-0.3 s before its first word (whisper starts run late), then re-transcribe
  the delivered file. [sound]
- **Before Generate:** screenshot the speaker chip and the text (a layout shift once cost about 780 credits). In a
  background tab, insert text with `execCommand`. [editr-main/tools, proxe-editor/tools]
- **Multi-speaker:** add library voices via the voice chip, then type, More voices, Explore, search, hover the row,
  and click Use. Triple-click merges blocks. [genie thread]
- **Voices on file:**
  - Cass for PROXe UK.
  - Ruhaan for ads.
  - Z's clone "Z" for founder reels and AI Wrap.
  - For Genie Kannada and Hindi, the KYC film's voices; for English, "English · Indian" voices.
  - Malayalam needs v3, not Multilingual v2.
  [voice-and-sound, memory]
- Call voices get a telephone EQ (highpass 320 Hz, lowpass 3400 Hz). [linkedin-editr/pipeline-and-tools]
- Real-footage montages carry no generated narration; real narrators voice the cards. [documentary-films]
- Bad camera audio: check each channel, then clean with DeepFilterNet (`C:\dev\tools\voicefix`) plus EQ. [sound]

## Music (ElevenLabs Music)
- Level every option to the same loudness before Z hears them. [documentary-films, today-in-ai]
- Make the film first, then the track to its length. To change the length, use Edit Song with "no new section, end
  with the Final Hit". A long return means start the track later, not trim or fade it. [today-in-ai, code-made-app-films]
- Costs about 30 credits a second (900 a minute). Adding lyrics switches the length to Auto (2-3 minute tracks).
  [editr-main/tools, social-editr/ai-pipeline]
- Endings stop cleanly on a beat. No start effects unless asked. A time Z points to is video time, not track time.
  [social-editr/video-craft]
- Trending IG sounds go on in the app at posting; never rip them. PROXe reuses the V1 bed with no chime. [05, brand-reuse]
- Story films with an approved benchmark follow that film's music structure (Genie: mood bed, scratch on the
  turn, brand theme under the checks). [genie]

## Edit
- **Hook:** the hook is a change of picture. Open on the problem or the payoff happening, never on an address
  ("if you run a clinic"). [05]
- **Captions:** a caption naming a product sits over that product. Ads have two text moments; never narrate the
  picture. [05]
- **CTA:** neat, the keyword in quotes in a second colour. The ending stays in motion; end card held 3-4 s. Ads are
  hook + meat + CTA modules, and frame 0 of every hook carries its title. [social-editr/video-craft, edit-and-delivery]
- **Talking heads:** 180-190 wpm, cut gaps over ~0.3 s, a cut every 2-3 s, cutaways on the spoken noun, alternating
  1.0 and 1.14 punch-ins, source fps kept. [edit-and-delivery]
- **Client footage:**
  - Study the whole account and split it into numbered ~3 s shots.
  - Rate the B-roll library 1-5 and keep only the 4s and 5s.
  - Premium shots only (no cheap stoves or clutter).
  - Gaps go in open questions, never under a false caption.
  [05, edit-and-delivery, reference-library]
- **Timing:** render each shot to an exact frame count from film time, then concat (`trim` drifted 0.8 s over 26
  shots). When cueing on a common word, pick its nth occurrence. [LEARNINGS, motion]
- **Grade:** take it from the approved film, on live action only, never on UI screens. No golden look.
  [genie, memory]

## QA
- Check a frame every 1 s, every 0.3 s around a fix, and each shot's first frame at full size (watermarks and name
  tags hide between contact frames). [documentary-films, today-in-ai]
- Transcribe the final mix. Compare picture and audio durations. Confirm stereo 48 kHz with ffprobe (mono went
  silent on some players). [sound]
- **Remotion:** run a decode check and a frame-to-frame brightness-jump check; watch the final at 0.5 s steps in
  both aspects. [linkedin-editr/pipeline-and-tools]
- Lip-sync: check it on a mouth crop, before and after. [genie]
