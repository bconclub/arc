# 08 · Sound layers, transitions and cliffhangers: the EDITR standard

Written 25 Dec 2026 by EDITR Main after Z's brief (24 Dec): "look at cliffhangers, look at how sound is used to improve
scenes... when the voice is coming in, when music is there needs to be risers and background sounds that actually make
it work. Ambient sounds." His example of what is wrong: the Windchasers New Year reel (v03), "really bad because the
transitions and sounds are not good". This applies to every film from every editor, not one brand.

How it was studied:
- **Reading:** sound designers and editors on their own work (Murch, Thom, Lievsay, Burtt, the A Quiet Place and
  Ford v Ferrari teams, Boom Box Post, ad mixers). 337 lines with sources: EDITR
  `content/research/cliffhangers-and-sound.md`.
- **Measuring:** 20 clips split into voice and everything else, then read against the picture cuts with
  `C:\dev\tools\editr-kit\layers.py`. Pictures and source list: EDITR `content/research/study-2026-12/`.
- **Not heard:** nobody here can hear. Every sound rule below is a starting point, and Z's ear decides.

## 1. What the measurements show

Share of the time under the voice that is music, ambience, or near silence (room tone only):

| Clip | Voice on | Music under voice | Ambience under voice | Near silence |
|---|---|---|---|---|
| Heat, diner scene | 91% | 4% | 20% | 76% |
| No Country, coin toss | 56% | 10% | 37% | 53% |
| The Dark Knight, interrogation | 61% | 25% | 24% | 51% |
| Jaws, opening | 70% | 26% | 54% | 20% |
| Apple, The Underdogs (ad) | 64% | 57% | 35% | 8% |
| CRED, Rahul Dravid (ad) | 97% | 51% | 38% | 11% |
| Swiggy, Voice of Hunger (ad) | 75% | 67% | 9% | 24% |
| Cars24 (ad) | 97% | 71% | 25% | 5% |
| Drishyam 2 trailer | 73% | 79% | 16% | 5% |
| **Ours: Genie KYC v10b** | 92% | 74% | 26% (the stereo song and a scratch, not a place) | 0% |
| **Ours: Genie Appa's gift v3** | 88% | 97% | 3% | 0% |
| **Ours: Windchasers New Year v03** | 82% | 97% | 3% | 0% |

What that says:
1. **Great dialogue scenes have almost no music under the talking.** The room and its small sounds carry the scene.
   The music comes in when the talking stops.
2. **The best ads keep music under the voice only half to two thirds of the time.** The rest is the place: ambience and
   real sounds. Ours is a flat slab of music from the first second to the last, with no place at all.
3. **In good ads the background moves.** In the Apple film it swells, drops to nothing so one line lands alone, and
   comes back, several times in two minutes. Ours is a straight line.
4. **Lines are led into and paid off.** In Apple, CRED, Swiggy, Drishyam 2 and A Quiet Place, 40-50% of lines have the
   background rising into them, and about half are followed by a hit or swell. In our KYC film the count is 0 and 0.
5. **Good ads leave room.** Apple, Spinny, Fevikwik and Swiggy have the voice on 57-75% of the time. Ours runs 82-92%,
   wall to wall, so there is no gap for a sound to be heard in.
6. **The voice carries the cut.** In the three Avyanna reference reels every single cut happens mid-sentence. In our
   Windchasers reel a third of the cuts sit in silent holes between lines, which is where a cut shows most.

Limits of the tool:
- It cannot count small effects under music (that measure returned zero everywhere and is not used).
- Loud effects can be mistaken for voice in action scenes.
- It reads the first two minutes only.

## 2. The standard: sound

Every film has these layers, each on its own track. Count kinds, not sounds: up to five different kinds at once, never
three of the same kind inside a second (Murch). Stacked whoosh + click + thump is three of one kind with nothing under
them, which is the "90s game" sound Z rejected.

| # | Layer | Rule |
|---|---|---|
| 1 | Voice | The words. Give it the room it is in: do not strip it to digital silence. If a noise cleaner was used, put room tone back under it. AI voices get a touch of small-room or car-cabin reverb to sit in the place. |
| 2 | Bed (one per location) | A steady background that runs the whole scene: low + mid + high parts, starting about 30 dB down, no events in it. Yard: far traffic, air, birds. Car cabin: closed, dull, faint rattle. Office: fan or AC hum. **The bed changes on the picture cut**; that is what sells a change of place. |
| 3 | Real sounds with a visible cause | Door (latch then thud), keys, bonnet, engine start, paper, footsteps in close shots only. Each once, on its action, never on an important word. Recorded or CC0, logged in LICENCES.md. |
| 4 | Swell / riser | One or two per film, at the real turn. It leads INTO a line or a cut and ends 100-250 ms before it; it never sits on top of words. 0.8-2 s long, energy below 300 Hz or above 6 kHz, out of the voice band. Best made from the scene itself (engine rev, cabin tone rising, a breath in). If the music already builds there, use none. |
| 5 | Music | Not wall to wall. It may drop out so a line lands alone, and return. Its own hits land on cuts. Brief the stops and rises into the track (ElevenLabs section boundaries) instead of cutting it afterwards. |

Shape of the film's sound:
- **Quiet before loud.** Half a second of bed only before the reveal or the punchline.
- **Leave gaps.** Write two or three moments of half a second or more with no voice, where the place is heard.
- **Phone speakers** play little below 400-600 Hz: beds and swells need mid content, and a sub drop does nothing.
- **Muted viewers** get nothing from sound: the question and the answer must also be on the picture and the caption.

Never: sounds for edit events (cuts, captions, numbers), the same sample repeated, a different room on every sound,
BBC Sound Effects in ads (their licence forbids it), sound effects from ElevenLabs.

## 3. The standard: transitions

1. **The voice carries the cut.** Cut while someone is speaking (mid-sentence), or lay the next line's first word under
   the old picture (start it about 8 frames before the cut) or let the last word hang over the new one. Never park a
   cut, or a trick, in a silent hole between lines.
2. **Close the holes.** Tighten gaps between lines to a breath (about 0.15-0.3 s) unless the pause is the point.
3. **One transition language per film,** not a mix of hard cut + digital blur + sped-up exit.
4. **A transition comes from movement in the shot:** a walk-in, a whip of the real camera, a hand crossing the lens, a
   match of shape or direction. The exit of one shot must be answered by the entry of the next (out to the right, in
   from the left, both moving). A fast exit into a static shot kills the energy.
5. **No digital zoom-blur smear** as glue. If no motivated move exists, use a clean cut on the voice.
6. **Cutaways on the word.** When a thing is named, show it (B-roll or a graphic) for 1-2 s while the voice continues.
   A talking head for 35 s with no cutaway is a list of clips, not an edit.
7. **Cuts land on the beat,** within about 0.08 s, for the whole film. Check the second half too: ours drifted to
   half a beat off after 20 s.

## 4. The standard: cliffhangers and open loops

1. **One question in the first 2 seconds, answered near the end,** never explained in between (Lee Child). The brand's
   proof is the answer, so the loop closes inside the ad.
2. **Small questions every few seconds,** joined by "but" and "therefore", never "and then".
3. **Cut on the question, not the answer:** on the inhale, the turn of the head, before the answer line. Never cut
   off a line halfway.
4. **Delay a reveal by one beat:** the face first (0.5-0.8 s), then the thing.
5. **Show the viewer something the character has not seen** (the wet patch under the engine).
6. **A button after the end card** (one dry line or sound) can seed the next part.
7. Do not fake it: withholding the product too long, or a promise the film does not keep, hurts completion.

## 5. Checks before Z sees a cut (run with the EDITR kit; no ears needed)

| Check | Pass |
|---|---|
| `layers.py` on the mix | Music under the voice well below 100%; some ambience share; the background line moves (not flat) |
| Bed stem, `silences` | No gap anywhere: a bed under every second |
| Bed change vs location cuts | Within 2 frames of each change of place |
| Voice stem between lines | Not digital silence (above about -55 dB): the room is still there |
| Words vs effects | No real sound or swell overlaps a word (word timings) |
| `shots` + line timings | No cut inside a silent hole longer than 0.3 s; every cut mid-line or pre-lapped |
| `beats` vs cuts | Every cut within 0.08 s of a beat, first half and second half |
| Transition strip (every frame, 9 before and after each change of place) | One language; exit answered by entry; no smear into a static shot |
| Cutaways | Each named thing shown on its word |
| First 2 s | The question is asked by picture, voice and caption |

Two versions for Z means two different ideas, not two mixes of one cut (Z, 26 Dec, section 8).

## 6. Case: Windchasers New Year reel v03 (the example Z gave)

Measured against its three reference reels (Avyanna Aviation), which the editor had only seen as one frame each:
- **Voice:** theirs runs unbroken for the whole reel. Ours stops five times, with half-second holes.
- **Cuts:** theirs are all mid-sentence (8-9 cuts). Ours has 12, and 4 sit in the holes.
- **Transitions:** theirs come from walking and camera whips into cutaways. Ours mixes three tricks, and each fast exit
  lands on a static standing shot.
- **Cutaways:** theirs has a car plate, a map of India in the sky and the plane's tail, each on its word. Ours has none.
- **Captions:** theirs are large, coloured and moving. Ours are small pills in one place.
- **Sound:** our noise cleaner left the voice at about -65 dB between lines, so six locations all sound like nowhere.
  Music level is not the problem (7 dB under the voice; the references sit 9-10 dB under).
- **Beat:** cuts drift half a beat off from 20 s onward.

Lesson for every job: watch the references all the way through and measure them before cutting. A single frame of a
reference tells you nothing about its pace, its cuts or its sound.

## 7. Learned building the first film to this standard (25 Dec 2026, same reel; Z has not heard it yet)

- **The place is already in the camera file.** The raw clips hold real room sound (-39 to -54 dB in quiet moments); our
  noise cleaner had taken it to -65 to -82 dB. Find a quiet half second per location in the RAW audio and shape a steady
  bed from it, so no download is needed. Check raw and cleaned audio line up before mixing them.
- **Look for the exit in the footage first.** In this reel the shoot already had a pan to a boy on his phone, a stand-up
  into the lens, a walk past the lens and a get-up. Watch every raw take to its last frame before inventing a transition.
- **Let the music's own stops land on the lines.** Map the track at 50-100 ms steps, find where it drops out and comes back,
  then choose the ENTRY point so those fall on the question and the answer. The track stays whole.
- **Do not trust `kit.py beats` alone.** It read a 150 BPM track as 99.4. Check it against the energy map before snapping cuts.
- **Find a riser's crest and place the crest,** not the start of the file, in the gap before the line.
- **Read the brand's newest SPEC log right before building.** This build first used a track Z had already rejected.
- **One owner per filename.** Two sessions wrote the same `build_v04.py` minutes apart. Work in your own subfolder with your
  own output tag when another session is on the same reel.
- **Do not hold every frame in memory.** A 34 s 720p reel ran the PC out of memory; render two shots at a time.

Open conflict, Z to decide: section 2 says music may drop out, but Z's standing rule is one track, untouched. Until Z
decides, never cut or mute the track; use a track that has stops written into it.

## 8. Read the kind of video first (Z, 26 Dec 2026, on the section 7 build)

Z's words: "I think it's like a fun video... why are you creating two videos of the same? If you're creating videos, create two
different angles so we can see which one we should lean towards... You haven't learned anything. Go back and learn."

- **Name the kind of video before using this file.** The section 7 build used serious-film craft (motivated exits, room tone, one
  riser) on a playful offer reel. It met the checks and still missed. Serious film, comedy, offer, explainer and recap need
  different cutting. Sections 2 to 5 are finishing craft, not the idea.
- **Two versions means two ideas,** each with its own hook, line order, music, text style and ending. A clean and a layered mix of
  one cut is not a choice. This replaces "send A clean and B layered" in section 5; the sound mix is our job.
- **Watch the look of the references, not only their timing.** The three Avyanna reels put big coloured words around the presenter
  on almost every phrase, with picture cards. We had measured their sound and cuts and still shipped small caption pills.
- **Comedy, from what the footage gave us:** open on the joke; make it readable with the sound off; keep the awkward pause and
  put something in it (we had been cutting out Rida's 1.6 s stare); cut tighter for the deadpan; save a visual reveal for the last line.
- **Search every take for the visual joke,** including frames after the line. A clip shot for one line can pay off another.
- **A soft-focus take can still give its voice** over another picture.

Status: two new versions built 26 Dec (newyear-rida/editr-main-angles). Z has not judged them yet, so these notes are not proven.
