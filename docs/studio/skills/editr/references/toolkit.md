# The editor's toolkit on this PC (installed 24 Dec 2026, Z: "the best editor out there... whatever you need")
C: runs near full; big tools and all test output live on D:. Nothing here replaces the tool-per-asset rule:
stills still come from ChatGPT, AI footage from ComfyUI, voice and music from ElevenLabs.

## EDITR kit: how we "listen" and measure (C:\dev\tools\editr-kit)
Run: `C:/dev/tools/editr-kit/venv/Scripts/python C:/dev/tools/editr-kit/kit.py <cmd> <file>` (prints JSON)
| Command | What it gives | Use it for |
|---|---|---|
| `shots <video> [--sheet out.jpg]` | every cut time + a numbered contact sheet | studying a reference reel's pace; indexing client footage |
| `beats <audio>` | BPM, every beat, downbeat guess, strongest hits | cutting on the music's real beats; finding the drop |
| `energy <audio> [--win 0.25]` | loudness curve + every jump of 6 dB or more | finding builds, drops, quiet stretches (risers, "anticipation") |
| `stems <audio> [--two]` | vocals / drums / bass / other as wav files (demucs, CPU, about 1x real time) | seeing what sits under a voice in a reference; lifting a voice off music |
| `lufs <files...>` | integrated loudness and peak per file | levelling music options to the same loudness before Z hears them; delivery check |
| `silences <audio>` | silent gaps | jump cuts, line timing |
Also in that venv: `auto-editor` (auto-cut silences in talking-head footage), `scenedetect`, `pysubs2` (read/write SRT/ASS).
Before guessing what Z means about sound in a reference: run `stems`, `energy` and `beats` on it and describe what is there.

## ffmpeg (already installed, full build 9.0)
Has vidstab (stabilise), rubberband (time-stretch with pitch kept), lut3d (LUT grades), xfade (transitions), chromakey,
libplacebo/tonemap (HDR), arnndn/afftdn (denoise), loudnorm, minterpolate (do not use on AI clips), NVENC, ProRes.

## Lottie in our seek(t) pages (C:\dev\builds\EDITR\lib\lottie)
`lottie.min.js` (airbnb/lottie-web 5.13, MIT) + `lottie-seek.js`:
`const a = await LottieSeek.load(el, 'file.json'); ... in __seek(t): a.seek(t - start)`. SVG renderer, no timers, so
renders are frame-exact. Tested with `lib/lottie/test/test.html` through `film/render.mjs`. Use for animated icons, ticks,
badges, counters made in After Effects or from LottieFiles (check each file's licence).

## Remotion official skills (`/remotion-best-practices`, v4.0.551)
Installed from remotion-dev/skills into ~/.claude/skills. Covers markup, captions, render, maps (3D city flyovers),
Lottie, 3D, audio, Studio. Use for all PROXe Remotion work, next to /editr and /motionmaxxing.

## Blender 5.3.1 (portable, D:\tools\blender-5.3.1-windows-x64\blender.exe)
- Headless from Bash: `blender.exe -b --python script.py` (build the scene in Python, render with Cycles on the
  RTX 3060 Ti via OPTIX). Proven with a test render. This needs no connector and works in any session.
- Use for exact, repeatable 3D: logos, products, cars and parts whose shape must not drift (the axle problem), with
  real light and physics. Render stills or image sequences, then cut them in like any clip.
- Connector "blender" (mcp-for-blender 2.7, C:\dev\tools\blender-mcp, registered in ~/.claude.json with
  DISABLE_TELEMETRY=true and BLENDER_MCP_SAFE_MODE=1): live control of an open Blender window. Needs Blender open with
  the add-on's "Connect" pressed (sidebar N > MCP). New sessions see its tools. Its paid 3D generators (Meshy,
  Hyper3D, Tripo, fal) have no keys and stay off.
- The Windows installer needs admin rights; the portable zip does not (checksum verified against blender.org).

## Where videos live (read this before saying a file is lost)
A disk cleanup moves every .mp4 older than 24 h from C: to `D:\Videos-from-C\<same path>` (2 Dec and 22 Dec 2026).
A missing video is almost always there. Finals are also copied to `D:\EDITR-finals`. Build scripts that need old clips
must read from D: or copy them back first. Never deploy a site folder whose videos may have been moved: the Genie
board went live with every film 404 this way. Its films' permanent home is `D:\Genie-board-videos`, and its deploy
script (`ARC/genie-assure/site/deploy.sh`) restores, checks and verifies.

## Study tools (25 Dec 2026)
- `C:/dev/tools/editr-kit/layers.py <video> [--keep]`: splits voice from everything else and reports what plays under the
  voice (music / ambience / near silence), how the background moves into and out of each line, and how cuts sit against
  the lines. Writes a picture. About 2x real time on CPU. Its small-effects count does not work under music: ignore it.
- `C:/dev/tools/editr-kit/study.py <video>`: loudness curve, quiet stretches, hits, risers, cut rate, how the clip ends.
- `C:/dev/tools/editr-kit/venv/Scripts/yt-dlp`: current downloader for study copies of references (YouTube, Instagram
  reels). Study only, to `D:\tools\study`; never reuse the footage or audio in our films.
- Copies of the three scripts are in EDITR `lib/`.
