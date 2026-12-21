# Pitfalls that cost us hours
Sources are ARC editr-main/edit-and-delivery, sound, code-made-app-films, documentary-films, today-in-ai, handoff,
EDITR LEARNINGS, and the Genie thread.

## ffmpeg
- **One graph doing too much stalls.** A video overlay plus many audio inputs in one graph can hang forever. Render
  the picture, then the sound, then join with `-c copy`.
- **Always pass `-nostdin`.** Without it, ffmpeg can wait on input that never comes.
- **Padding:** use `amix=duration=longest` plus `-t`, or `apad=whole_dur=<s>`. Never a bare `apad`, and never
  `apad`/`atrim` after `amix`.
- **Input count:** 12 or more inputs can die silently. Pre-mix the stems.
- **Text:** `drawtext` crashes on this PC, so make caption PNGs in PIL.
- **Loudness:**
  - AAC adds up to 3 dB of true peak, so limit at about 0.70 or -1.5 dBTP.
  - `alimiter` needs `level=disabled`.
  - Never run single-pass `loudnorm` on a full mix with a quiet open.
- **Timing:** render each shot to an exact frame count and concat. `trim` drifts.
- **Flag spelling:** `-vsync` is gone; use `-fps_mode passthrough`.
- **Video ends early:** if the video runs shorter than the audio, the mux can wait forever. Pad the video with
  `tpad=stop_mode=clone`.

## Shell and Python on this PC (Git Bash)
- `pgrep` doesn't exist, so loops built on it exit at once. Use PowerShell `Get-CimInstance Win32_Process`.
- Never run two render loops at once. Kill stuck python and ffmpeg processes before re-running, because Windows keeps
  files locked. Use `shutil.rmtree` for folders.
- Use `set -o pipefail`. Heredocs and `while read` loops eat stdin. Write longer Python to a file.
- `python -I` can't import sibling files.
- Print non-ASCII with `PYTHONIOENCODING=utf-8`, or it crashes on cp1252.
- A page variable named `top` gives blank frames in puppeteer renders.

## Browser and tools
- **ComfyUI:**
  - A page script longer than about 45 s times out. Poll in short calls.
  - Page `fetch` to localhost is blocked, so upload through an injected file input.
  - Auto-download listeners can miss outputs. Download by output order from what the `executed` events captured.
- **ElevenLabs:**
  - Downloads can grab old files from Downloads. Move only files under 5 minutes old.
  - Check the voice chips before Generate.
- **Vercel:**
  - `vercel deploy --prod` ships the whole folder, so another session's half-done edit goes live too. Re-read the
    page and message that session first.
  - Media paths must be absolute (`/ads/v/...`), because `/ads` without a trailing slash breaks relative paths.
- **SendUserFile:** files over 30 MB don't reach the phone. Send a compressed copy or the board link.
- **Peer sessions:** a message can be lost when the app restarts. Re-send anything that matters.
