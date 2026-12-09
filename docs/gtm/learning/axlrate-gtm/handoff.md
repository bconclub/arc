# Handoff to the full-time GTM agent

> **Date:** 2026-10-26 (session 08 tasks added 2026-10-28)  
> **From:** Axlrate PROXe GTM session (Z's GTM strategy thread)  
> **Use it:** The full-time GTM agent and its sub-agents (outbound writing, logging, social). Pick these up and run
> them there. Every send, post or spend still waits for Z (brief rules).

Read first, in order: ARC `gtm_brief` and `gtm_plans` (source of truth), then [method.md](method.md),
[founder-feedback.md](founder-feedback.md), and the file named in each task.

## Run now
1. **30-account call pilot (India).** Bigger, better players: owner-led clinics/hospital groups, coaching chains,
   real estate developers, wellness, multi-branch businesses, auto dealers, 30-100+ enquiries a day, Bangalore first.
   - Data: Apollo free people search (founder / owner / CEO / MD, 30-200 staff, India) for names and LinkedIn links,
     free; mobiles from Apollo's free credits only (8 credits a phone, about 35 phones in the 282 left). No paid plan.
     Also work ARC Outreach's ~650 unworked "identified" targets (Maps, Aug sheet, Ad Library), free.
   - Show Z the list before spending any credit; Z cuts it.
   - Touches: call (Z for the top 10; PROXe voice agent for the rest once Z approves the script), WhatsApp after a
     call, LinkedIn connect. Flow, timing and messages: [messaging-kit.md](messaging-kit.md). Script: [tools.md](tools.md).
   - Log every touch in ARC `outreach_targets` / `outreach_activity`; yeses become PROXe leads; TEMQ words vs actions
     and the commitment point go to `proxe_commitment_matrix`.
2. **Daily social.** 08:30 weekday kit for Z (15 connects with links, 8 posts with draft comments, 1 X post), Z sends
   by hand, log it, Friday review. Rules and voice: [social-playbook.md](social-playbook.md). No LinkedIn automation.
3. **Investors and events.** Next actions at the end of [investors-and-events.md](investors-and-events.md): warm intro
   paths to Artha India Ventures and Claypond first; Bengaluru Tech Summit (17 to 19 Nov) investor programme
   application is free, the Rs 30,000 + GST booth is Z's call; check DIDAC (25 to 27 Nov) stall cost.

4. **From session 08 (28 Oct, [session-08.md](session-08.md)):**
   - TEMQ Money (Actions) = 1 until finance/invoice/payment actions. The sheet's TEMQ tab was rebuilt on this rule
     on 28 Oct (new columns: Perceives us as (VPP), Pain in Rs, Last money action, Outcome for next conversation; a
     "How to score" key at the bottom). Keep it that way. Still to do: `proxe_commitment_matrix` (waits on Z) and
     PROXe's note scorer (PROXe Core), which scored Gravity's price talk as a 4.
   - Niranjan = Next Page (one account). Sudhir Mangrulkar (physiotherapy) is not Dr Sudhir (Frank Public School).
   - Cold or stalled pipeline (Genie Bikez first, then Frank Public School, Vidya, AsquareB): draft one pain-trigger
     message each, with their own numbers (Genie: ~Rs 40K a day at stake). Outcome is a reply. Z sends.
   - Before every call or visit, write its one outcome in the account note. Z walks into 3 businesses this week.
   - No free websites/setup offered before pain and value land, and never a payment link before alignment.

5. **From session 09 (11 Nov, [session-09.md](session-09.md)):**
   - Z's target: 15 demos before next session, from the ~35 warm leads (~20 outbound-dialer interest, ~15 ad
     inbound), each only after their loss as per TEMQ is in the account note. Prep a loss-finding question list per
     lead for Z's call; no demo invites before that.
   - Day-2 trial check: for every brand in trial, read conversations and team logins on day 2 and flag Z if flat,
     with the loss line ready for Z's call.
   - Case studies (Zensquare, Scan2Kare, Ahoy, Windchasers): collect before vs after numbers; no result without a
     baseline.

6. **From session 10 (18 Nov, [session-10.md](session-10.md)):**
   - ICP for PROXe: 20 to 30+ leads a day, multi-location, heavy lead flow. Lists, ads and dialer filters use it.
   - Demo gate: Z's four questions (leads a day, ads, team, trouble), then the loss. Then company profiling and the
     Dream 100 (prepare it).
   - Tag every lead and demo with its experiment (new ICP outbound, new ads, old-pool rework of 300+ leads). Target:
     each caller 20 good calls and 2 demos a day, 15 demos a week; 30 demos by 25 Nov. Weekly count per experiment.
   - Write the callers' playbook (list building, calling, scripts) so the next hires ramp in half the time. No new
     hires for 15 days to a month.
   - Case studies: call, draft the review from their words, send for approval. Ask before recording.

7. **From session 11 (25 Nov, [session-11.md](session-11.md)):**
   - Keep two lists, problems we solve and outcomes we enable, each with its pain line. Every outbound message, ad
     and script starts from one item. Fill them with real customer numbers as they come in.

8. **From session 12 (2 Dec, [session-12.md](session-12.md)):**
   - Lead PROXe calls, ads and scripts with the three outcomes (more bookings from the same ad spend, team on the
     right lead, more leads without hiring). Speed to lead and the rest are benefits, used later.
   - Move the dialer checklist and the voice-agent script to BOQ-to-CRQ pairs (pain-model section 4b); several CRQs
     before any demo. Log the lead-verdict fields (pain-model section 10).
   - Competitor list: businesses unhappy with their current lead tool or agency.

9. **From session 13 (9 Dec, [session-13.md](session-13.md)):**
   - Dialer and voice agent log `listening_mode` (conditioned / consequence) per call (pain-model section 4c).
   - Pre-call research on the decision maker: what is at stake for them. First emails ask for a 20-minute call, no
     pitch.
   - AI-call objection vs concern handling in the scripts; "send me details" after a demo is logged as a failed demo
     and followed by a CRQ call, not a brochure.

## Outbound callers: ready (from PROXe Core, 26 Oct, on Z's go)
- **Agents** (ElevenLabs, all on the Sanket voice): Intro Cold (`noname`, V4: "Hi, is this {business}?", the opener,
  then "who am I speaking with", goal ~30 s and a callback time for Thanzeel, end reason `callback_requested`);
  Intro DM (`dm`: "Hi, is this {first_name}?" then the opener); Follow-up (`warm`: needs `last_summary`, no re-pitch).
  All: one question per turn, never repeat, kind exit on no, price only if asked (Rs 9,999 + GST, 7-day trial,
  1,000 leads + 250 AI voice min, 2 seats).
- **Openers to A/B test** (`opener` 1-5 in the dial body, logged as `opener_variant`): 1 "Hi, I'm Proxy, an AI,
  calling to introduce myself. Can I have thirty seconds?" 2 "...Is this a good time?" 3 "Hi, I'm Proxy, an AI for
  your leads. Got a minute?" 4 "...I saw your ads on Facebook and wanted to introduce myself..." (only for prospects
  that really run ads) 5 "...I saw your ads on Facebook and I'm just calling to chat about them..." DM versions add
  "Hi {first_name}," in front.
- **How to dial:** goproxe.com/bdr (opener picker + listen list), or `POST goproxe.com/api/outreach-dial` with
  `Bearer DIAL_API_KEY`: `{ phone, agent: "noname"|"dm"|"warm", opener: 1-5, target_id, vars: { business_name,
  vertical, city, first_name, last_summary } }`. ARC reserves first (24 h cooldown). Scripts:
  `GET /api/outreach-dial/agents` (operator session).
- **Clear before volume (Z's calls):** bot dials are locked to `DIAL_ALLOWLIST` (one test number today), widen per
  approved batch; quiet hours 8 PM to 9 AM IST; TRAI: promotional cold calls should come from a 140-series number and
  skip DND numbers, today's caller ID is a normal number (+91 80653 55717); one live test each of Intro DM,
  Follow-up and Intro Cold's newest opening to the test number before the first batch.
- **26 Oct, after the pause (PROXe Core 2e5c601, calling resumed on Z's go):**
  - Intro Cold never says the business name ("Hi, am I speaking with the {vertical}?").
  - All three agents wait for "Hello?" before speaking, hang up silently on IVR menus, never speak their reasoning,
    and ask once for a time ("tomorrow morning or afternoon?") instead of ending on "thank you".
  - The model stays as ElevenLabs has it (Z: don't plug in our own).
  - Send `vertical` as the plain type ("dental clinic", "coaching centre"), never "business"; spokenBusinessName
    drops areas, commas and slash words.
  - On every booking, send `industry` (or `vertical`) and `city` to PROXe `/api/agent/outreach/call-booking`; it
    sends WhatsApp template `proxe_demo_confirm_v1` (date + time) and sets Last touch to WhatsApp.
  - Calls tab shows opener chips, "Connected · Call booked", "IVR drop", and why a call didn't ring (SIP code + side).
  - Known, unfixed: one-way audio on some calls (prospect keeps saying "Hello?"); a fair share of SIP 403 / timeouts
    on our line. Watch "Didn't ring" reasons and tell PROXe Core if 403 ("Network refused our call", our side) climbs.
  - Earlier on 26 Oct (~4:30 PM) calls went out that did not pass ARC's reservation step and Z paused calling;
    every dial must go through `/api/outreach-dial` so ARC reserves it.
- **Measure per opener:** interested + callback_requested per 100 connected (September baseline: 6 interested of
  59 connected).

## Three channels (Z, 2026-11-02): calls, WhatsApp, email all needed
- **Calls:** ARC shows 0 dial reservations since 26 Oct 13:26 IST. Find out if calling stopped or bypasses ARC. Before
  volume: widen `DIAL_ALLOWLIST` per approved batch, settle 140-series + DND scrub (TRAI). Pool: 454 identified
  targets with phones. Log to `outreach_activity`, which is empty today.
- **WhatsApp:** the kit's Marketing templates need creating and Meta approval; `proxe_after_call_v1`,
  `proxe_followup_v1` and `proxe_closeout_v1` are not in PROXe's template config. Use the separate outbound number
  in messaging-kit.md, never the main PROXe number.
- **Email:** candidate is Warmbly (github.com/warmbly/warmbly, Apache-2.0, Go, Docker Compose, v0.6.x, 854 stars,
  created Jan 2026). It sends through our own mailboxes; it brings no lead data. Self-host needs a server, a separate
  lookalike domain with SPF/DKIM/DMARC and new mailboxes (spend: Z's go), and about 2 weeks' warm-up, so no volume
  before mid-Nov. Warmup pool for self-hosted instances depends on Warmbly Cloud, whose launch status is unclear:
  verify first. Read the install script (`--dry-run`) before running. Pool: 238 identified targets with email.

## Not now
- Superseded 2026-11-02 for India (see Three channels). UK cold email only after: separate lookalike domain on Workspace with SPF/DKIM/DMARC,
  2-week warm-up, UK postal address + unsubscribe, GBP price, sender decided (Z or BVCL). See messaging-kit.md.
- No Instantly (Warmbly under review instead), no Apollo sequences, no Apollo inbox linking, no paid Apollo plan.

## Waiting on Z (ask, don't assume)
- Outbound call script go (PROXe says it is an AI; one agent instead of three).
- Cold WhatsApp to Apollo numbers as Marketing templates, or call + LinkedIn only until they reply (recommended).
- Calculator link: make it public or move to goproxe.com/calculator (recommended).
- "Website + PROXe live in 7 days" offer line, booking link, UK GBP price, UK sender.
- Council #14a / #15 sprint written into the brief; Scale card; BCON's own ICP; PROXe prompt price fix
  (web.ts quotes 500 leads + 100 min, Core is 1,000 + 250).

## Housekeeping found on the way
- Google Workspace payment for bconclub.com failed on 3 Oct (card declined): Z to confirm billing.
- An automated email from bconclubx@gmail.com to connect@bconclub.com bounces every 3 days.
