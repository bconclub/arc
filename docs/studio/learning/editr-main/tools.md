# Tools: how we drive them and what bites

All browser work happens in the BCON Chrome via Claude in Chrome. The founder signs in; we never type credentials,
buy or upgrade.
- **Superseded 7 Dec 2026:** on this PC Claude in Chrome must use the **BCON Club** profile, deviceId f28429cc (CLAUDE.md). The note below is the older setup.
- **Each machine has its own browser ID.** On the Windows PC at `C:\Builds\EDITR` it is **"BCON EDITR"**
  (deviceId `371f3d63...`, 2026-11-11); `f28429cc...` is the older BCON Club browser on another machine, and its
  downloads land on that machine, not this one. Don't pick from `list_connected_browsers` names ("Browser 1-4" mean
  nothing): call `switch_browser`, the founder clicks Connect in the right Chrome and names it.
- **Full-res images without downloads:** overlay the ChatGPT image at natural size in two side-by-side tiles, `zoom`
  each tile with `save_to_disk` (returns native pixels, ~941x836), then stack them with ffmpeg `vstack`
  (EDITR `content/claymation-test/stitch.py`).

## ChatGPT (images)
- Type the prompt as **one line**: a newline in `computer type` presses Enter and sends only the first paragraph.
  If that happens, let it finish (or stop it), then send the full prompt with "ignore that image".
- Send with Return or the send arrow; if the text stays in the box, click the arrow.
- Downloading: `fetch(img.src)` → `<a download>` from page JS **did not land** (2026-10-24). What works: the image's
  share icon → share dialog → **Download**. If the image is part of a pair, the icon first asks "This image / All".
- Downloads arrive in `C:\Users\<you>\Downloads` as `<uuid>.tmp` and **get cleared within seconds/minutes**: copy
  immediately, picking by `find Downloads -mmin -1 -size +1000k` (never just "newest .tmp": an old stray .tmp can be newest).
- Images come out 941x1672 (9:16). Pad/scale to 1080x1920 JPEG before uploading to ComfyUI.

## ComfyUI Cloud (video)
- Page JS: `const app = comfyAPI.app.app; const api = comfyAPI.api.api`.
- Open a fresh tab for your graph: `await app.extensionManager.command.execute('Comfy.NewBlankWorkflow')`. Never clear
  a workflow someone else has open.
- Uploads: inject `<input type=file multiple>`, `find` it, `file_upload` the files, then for each:
  `api.fetchApi('/upload/image', {method:'POST', body: FormData(image, overwrite)})` → use the returned hashed `name` in
  LoadImage.
- Build nodes with `LiteGraph.createNode(type)`, `app.graph.add(n)`, set widgets (call `w.callback(v)` for dynamic
  combos like `model`), `a.connect(slot, b, inputIndex)`. Queue with **`app.queuePrompt(0,1)`** (partner nodes need the UI
  token; `api.queuePrompt` gives Unauthorized).
- Check it landed: `/queue` (`queue_running`), then `/jobs?limit=1&sort_order=desc` and `/jobs/<id>` for outputs.
  Download: `api.fetchApi('/view?filename=<hash>&type=output')` → blob → `<a download>` (this one does land).
- A JS call that waits more than ~45s times out the tool; poll in ≤40s chunks (helper `zsWait(38000)`).
- Money: `/billing/balance` → `effective_balance_cents/100`. "Subscription or credits required to queue workflows" /
  "Update payment to run" with credit showing = payment method failed: stop, founder fixes it.
- Tool output blocks long base64-looking strings (node type lists show "[BLOCKED]"); print only what you need.

## ElevenLabs (VO + music only)
- TTS: click inside the text block before select-all (otherwise ctrl+a selects the whole page). Voice picker top right.
- The per-generation **Download** buttons work when clicked by ref (`find` "download buttons for Generation 1 and 2");
  coordinate clicks and the player-bar download did nothing. The audio element's blob can't be fetched from page JS.
- Music: Generations list → download icon → choose MP3. Two variants per run.
- A "credits remaining" upgrade pop-up appears at ~10%: close it.

## Drive
- The connector reads/searches/copies; big uploads go through Chrome: capture Drive's file input by patching
  `HTMLInputElement.prototype.click`, inject your own input, `file_upload` (≤ 10 MB per call), hand the files over with
  a DataTransfer and dispatch `change`. Over 10 MB: `split -b 9000000`, upload chunks, rebuild `new File([...])` in the
  page, check SHA-256, then hand over.
- 2026-11-25: the Drive connector's `create_file` (file reference) refuses anything over 10 MB. Shift+U no longer
  clicks Drive's file input, so the capture above caught nothing. What worked: open the folder, rebuild the file from
  9 MB chunks as above, then dispatch `dragenter`, `dragover`, `drop` (a `DragEvent` carrying a DataTransfer with the
  File) on `document.elementFromPoint` in the file list. Confirm with a connector search: `fileSize` must match.
- 2026-11-25: there is no Google Sheets connector in this setup, so the BCON Video Library sheet row can't be written
  from here. Add the row to EDITR VIDEO-LIBRARY.md and tell the founder the sheet row is still pending.
- 2026-11-29: `create_file` really tops out near 7 MB of file (10 MB payload after base64). When Chrome is not connected,
  a two-pass 1080p copy at ~1.6 Mbps video + 112k audio fits a 30 s reel in 6.5 MB; upload that, say it is a reduced copy
  in the Drive description, and put the master up through Chrome later.

## ARC Studio (sharing understanding with every agent)
- No ingest secret on the Windows PC, so use the ops API from the logged-in arc.bconclub.com tab:
  `POST /api/ops/studio {name, mood, palette, brief, site_url}` → slug; `PATCH /api/ops/studio/<slug>` (logo_path etc.);
  `POST /api/ops/studio/<slug>/items {upload: name}` → `signedUrl`, `PUT` the file, then `POST {kind: note|image|video,
  title, body, image_path, prompt, source, tags}`.
- Feed files in with one injected file input; build the payload (brief, notes, prompts) in a Python script first
  (`zensquare_moodboard/arc/make_payload.py`). Never put credentials in notes.

## Instagram references
- `/embed/` page exposes the video src; fetch it on the CDN page to download. Video won't load in a background Chrome
  tab; use the app's browser pane.

## Studio (live edit view, localhost:4401)
- `studio/studio.mjs` in the EDITR repo, driven by `studio/_explore/now.json` (re-read every 2 s, gitignored). `.claude/launch.json` has
  the `studio` entry. `studio/now.py` updates fields, `studio/log.py` adds a timed activity line. See house rule 10.

## Browser and ElevenLabs quirks (2026-11-02)
- The extension's selected browser can flip between calls ("not in Claude's tab group"), and display names change. Call
  `select_browser` with the BCON deviceId in the same message as each browser batch. The deviceId is what counts.
- ElevenLabs TTS: page layout shifts cost two broken takes (about 780 credits). Screenshot and check the speaker chip and the text before Generate.
- Read the balance before planning sound: bottom of the TTS page, or `/app/subscription` for the renewal date. Music is 30 credits a second.
- Openverse often times out; Wikimedia Commons worked for SFX. Check the licence and listen for a usable file.


## ElevenLabs, 17 Nov 2026 (thread: EDITR Main fork (forward slash), 17 Nov 2026)
- **Voice picker:** Settings tab, click the Voice row, "My voices", type the name, hover the row and click **Use**
  (clicking the row itself only previews, and may preview the neighbour). The founder's clone is **Z**; "Z V1" is old.
- **Model row:** a new professional clone can be ready on Eleven v4 while still "being fine-tuned" for older models; use v4.
- **Typing a long script** into the v4 box can freeze the tab for 30 s (the tool call times out but the text lands);
  take a screenshot before retrying. Click inside the paragraph first, or Ctrl+A selects the whole page.
- **Downloads:** each generation card has its own download icon; the positions move when the window resizes, so screenshot
  before clicking. Files land in Downloads as `ElevenLabs_<UTC time>_<voice>_pvc_...mp3`; copy them out at once.
- **Music length:** the duration menu's Custom field is a text input (placeholder `mm:ss`) that ignores typing. Click
  Custom, then set it from the page: native value setter + `input`, `change` and an Enter keydown. Two 55 s options
  cost 1,650 credits. Download menu per track: MP3 / MP4 / WAV.
- The browser extension can drop for a minute; `list_connected_browsers` again and wait for the BCON Club browser
  (deviceId f28429cc) rather than using whichever browser is listed.

## Event footage from Playbook, cut to a beat grid (14 Dec 2026, thread: WC Aviators Meetup event film)
- **Playbook's website in the BCON Club Chrome has no access to the windchasers workspace** (signed in as brands@, zero
  workspaces). Use the Playbook connector instead: `list_assets` (folder token, `nested_assets`, page 1..n, 100 a page),
  `get_asset_download_urls` (25 a call, signed URLs for the untouched originals, valid about a day).
- **Keep the URL lists out of the main context.** A 100-row page with `display_url` is about 30k tokens. Have a small
  helper agent make the call and read the raw result from disk: oversize results land in the session's
  `tool-results/toolu_*.txt`, the rest sit in `subagents/agent-*.jsonl`. Parse with a script (see EDITR
  `content/windchasers/aviators-meetup/event-film/index_fetch.py` and `fetch_selects.py`).
- **Index before downloading:** `display_url` is one poster frame per video. 790 posters make 20 contact sheets of 40;
  look at those, pick the selects, download only them (90 clips = 13 GB of 134 GB, about 10 minutes), then make 540p
  proxies and 8-frame strips to choose in-points. A poster does not show shake or what happens later in the clip.
- **FX30 event clips are 60 fps Rec.709 4K, mostly shot vertical** (rotation flag): 0.5x slow motion is free at 30 fps.
- **Cut on a measured grid, not by eye:** `beats.py` (numpy only) gives tempo, first beat, how many strong onsets sit on
  the grid and the level of low/high bands per bar, which shows the drops and risers without hearing the track. Place
  shots in beats in the EDL, turn beats into frames from absolute film time, render each shot to an exact frame count
  and concat. `review.py` then detects the real cuts in the export and compares them with the grid.
- **Two music options cost one extra render:** if both ElevenLabs variants share tempo, the same EDL moves by the beat
  offset between their section starts.

## Editor's toolkit installed 24 Dec 2026 (Z: "the best editor out there... whatever you need")
Full detail: `../../skills/editr/references/toolkit.md`.
- **EDITR kit** `C:\dev\tools\editr-kit\kit.py` (own venv): `shots`, `beats`, `energy`, `stems` (demucs), `lufs`, `silences`,
  plus auto-editor, scenedetect, pysubs2. This is how we measure sound and pace, since we cannot hear.
- **Lottie** in seek(t) pages: EDITR `lib/lottie/` (`lottie.min.js` + `lottie-seek.js`), test-rendered.
- **Remotion official skills**: `/remotion-best-practices`.
- **Blender 5.3.1 portable** on `D:\tools\` (headless `-b --python`, Cycles on the RTX 3060 Ti) + the Blender connector
  (reporting off, safe mode on). The Windows installer hung on an admin prompt; the portable zip needs none.
- **Videos move to D:.** A disk cleanup moves .mp4 files from C: to `D:\Videos-from-C\<same path>`. On 22 Dec that
  emptied the Genie board's video folder, and the next deploy put the board live with every film 404 (found and fixed
  24 Dec). Board films now live in `D:\Genie-board-videos`; deploy only with `genie-assure/site/deploy.sh`.
