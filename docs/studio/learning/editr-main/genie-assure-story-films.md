# Genie Assure story films: what 14-15 Dec 2026 taught us

Client: Genie Assure (used-car inspection, Bengaluru). Approved benchmark: the Kannada KYC "Know Your Car" film v10b.
Built on top of it: 4 story films (Love at First Sight, Lady-driven, Appa's gift, Bhai/Maga I'm Buying It), each in
Kannada + English and Hindi + English. Working files: EDITR `content/clients/genie-assure/` (`LOVE-AT-FIRST-SIGHT.md`,
`VERSIONS.md`, builder `lafs/voiced.py`, music `lafs/music_mix.py`). Client board: https://kyc.genieassure.com/ads
(source ARC `genie-assure/site/ads`).

## 1. The approved film is the spec, for every part
Z had to point out each of these one at a time. Next time, copy all of them from the approved film on day one:
- **Voices:** the same voices per language as the approved film. English accents did not land; Kannada and Hindi
  (each mixed with English) come first, English last.
- **Checks part and end page:** reuse the approved screens. Never rebuild them in a reference's style. A reference is
  only an example: I rebuilt the ending as Spinny-style stacked pills and Z rejected it ("going in round").
- **Captions:** the approved film's style. That means 1-3 words per chunk on the spoken burst, white Montserrat 700
  52 px, thin ink outline, no box, and a 0.12 s blur and fade in and out. Our big whole-line captions were wrong. The
  outline needs to be darker (about 90%) where a white shirt sits behind the text.
- **Grade:** the approved film's grade (`film/post9.sh`: lifted blacks, rolled highlights, saturation -10%, slight
  softening, vignette, fine moving grain). Apply it to live action only, never to website or report screens.
- **Tagline:** the approved film's tagline, in the film's language, is the last line every time.

## 2. Words
- Always "Genie Assure", never "Genie". No price in the voiceover or on the end card (the price varies per car).
- Listen for homophones. Kannada "check book ಮಾಡಿ" was heard as "chequebook", so the line became
  "ಇವತ್ತೇ Genie Assure book ಮಾಡಿ".
- Cut any line Z calls not needed, in every language that carries it ("आपकी गाड़ी तक आता है").

## 3. Frame and layout
- The title pill sat on a face. Map face positions on every opener before placing text. Here the faces were at
  y 180-780 in all four openers, so the title moved to y 1250.
- Frame 0 is the title frame. The music opens on a 0.4 s punch over that held frame (frame 0 cloned, music lifted
  about 9 dB, easing back under the voices by 0.9 s), then the voices start.

## 4. Music (Z: "should start with the punch")
- Each story gets its own ElevenLabs Music v2.5 bed for its mood. The bed stops on the turn line with a CC0 record
  scratch. Then the approved film's brand track (Road Trip Bounce) plays under the checks and ends with the film.
  Appa's gift uses one warm track for the whole film instead.
- Levels follow the approved film: voices -16 LUFS, music -31/-32, scratch -24, master -14.

## 5. Motion: model choice and real prices (ComfyUI Cloud, 211 credits = $1)
Prices come from each node's `price_badge` in `/object_info` and from actual spend in `/billing/events`.

| Model | Clip | Credits |
|---|---|---|
| Seedance 2.5 | 1080p, 4 s | 693 |
| Seedance 2.5 Flash | 720p, 4 s | 185 |
| Seedance 2.5 with reference audio (lip-sync) | 720p, 4 s | 282 |
| **Kling 2.5 Turbo pro** | **1080p, 5 s** | **74** |
| Kling 3 Omni | 1080p, 5 s | 118 |
| MiniMax Hailuo | 1080p, 6 s | 103 |
| **Kling Lip Sync** | per clip | **about 21** |

- Kling 2.5 Turbo's cheapest setting is already 1080p, so the test is the final.
- A whole film in Kling (9 clips) cost 666 credits. The same film in Seedance 1080p would have cost about 6,200.
- Price the whole project in credits before any run: clips × credits per model, with retakes. Z wants it in credits.

## 6. Lip-sync is not optional on dialogue films
- I left lip-sync out to save cost and only said so in a table. Z: "I can't see even one lip sync properly done… Lip
  sync is really important." Never drop it on my own. Ask, or include it.
- The cheap fix runs on the clips we already have. Kling Lip Sync (video + our ElevenLabs line) costs about 21
  credits a clip. Its language setting only offers English or Chinese, but it syncs from the sound, so Kannada and
  Hindi work with `en`.
- The input video must be 2-10 s with the face visible. Pad shorter lines with silence to 2 s.
- Only sync shots where the speaker's face is on screen.

## 7. Stills: physics and look
- A premium inspection brand needs a clean setup: a well-kept car in a tidy driveway, not oily or grimy parts. Z
  rejected the dusty engine and axle shots.
- ChatGPT twice drew the suspension through a see-through tyre. Rewording did not fix it, so we changed the shot to
  the real wheel-play test: hands rocking the tyre, with nothing behind the wheel shown. When an image fails twice the
  same way, change the shot, not the prompt.
- Check every still at full size for hands, eye-lines and physics before any motion.

## 8. ComfyUI mechanics that worked (Claude in Chrome, BCON Club)
- **Uploads:** a page `fetch` to localhost is blocked. Inject a hidden `<input type=file>`, fill it with
  `file_upload` (10 MB per call, so send JPGs), then POST each file to `/upload/image`. Videos and audio go the same
  way.
- **Queueing:** `app.loadApiJson(workflow) + app.queuePrompt(0,1)`, one job after another. Catch outputs on the api
  `executed` event and download them through `/view`.
- **Dynamic combos in API JSON:** e.g. SaveVideo `format: 'auto', 'format.codec': 'auto'`.
- **Kling output:** 1080x1920, 24 fps, 5.04 s. The last second can drift; use the first 3.5 s.

## 9. Render pitfalls (cost us about an hour)
- One ffmpeg graph with a video overlay plus 6 audio inputs stalled forever on some films. The fix that holds is
  three steps: picture, then sound, then join with `-c copy`.
- Always pass `-nostdin`, and `apad=whole_dur` (plain `apad` never ends).
- Never start a second render loop while one runs. They fought over the same folders, and killed processes left
  locked files.
- Git Bash has no `pgrep`. A wait loop built on it exits at once.

## 10. Delivery
- Put the version on everything: the card on the board, the file name (`GenieAssure_<Story>_<Lang>_<v>.mp4`) and a
  log line on the board.
- Update the client board on every new version without asking.
- Keep tool names off client-facing pages (no "Kling", no "ChatGPT").
- The board deploys its whole folder with `vercel deploy --prod`. Another session edits the same page, so re-read it
  before editing and message that session before deploying.
- Final statics are made whole in ChatGPT (type and layout included). Our code-typed statics were rejected as sketches.
