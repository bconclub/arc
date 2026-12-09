// The open PROXe briefing: no key, so any chat can read it from a pasted link.
//
// GET /api/public/proxe-brief                          overview: story + numbers by week and month
// GET /api/public/proxe-brief?part=leads&group=<g>     lead cards for one group, 60 a page (&page=2 ...)
//        groups: hot, warm, booked, callbacks, inbound, outbound, bad, recent, all
// GET /api/public/proxe-brief?part=conversations       the latest messages, newest first
//
// Open on purpose (Z, 9 Dec 2026): everything except money and lead contact
// details. The story is the "proxe_open" row in agent_context (no prices, costs
// or revenue). Leads go by their business; the person's name, phones and emails
// are masked in summaries, notes and messages.
//
// Pages are short and written as plain lists, not wide tables: chat apps that
// fetch a link cut long pages and lose track of 10-column rows.
//
// Booked means a demo or meeting was actually booked. A callback the AI caller
// or the team set up ("call me back at 4") is NOT a booking and is counted
// separately (Z, 9 Dec 2026).
//
// Lives under /api/public/* so the session-cookie middleware lets it through.
import { readContext } from "@/lib/arc/agent-context"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" }
const PAGE = 60
const DAY = 86_400_000

type Json = Record<string, unknown>

type Lead = {
  id: string
  customer_name: string | null
  first_touchpoint: string | null
  last_touchpoint: string | null
  brand: string | null
  lead_stage: string | null
  lead_score: number | null
  created_at: string
  last_interaction_at: string | null
  booking_date: string | null
  booking_time: string | null
  unified_context: Json | null
}

type Message = { lead_id: string | null; channel: string | null; sender: string | null; content: string | null; created_at: string }

const LEAD_COLS =
  "id,customer_name,first_touchpoint,last_touchpoint,brand,lead_stage,lead_score,created_at,last_interaction_at,booking_date,booking_time,unified_context"

// ---------- reading ----------

function proxeHeaders(extra: Record<string, string> = {}) {
  const key = process.env.PROXE_DB_SERVICE_KEY || ""
  return { apikey: key, Authorization: `Bearer ${key}`, ...extra }
}

async function allLeads(): Promise<Lead[]> {
  const url = process.env.PROXE_DB_URL
  if (!url || !process.env.PROXE_DB_SERVICE_KEY) throw new Error("PROXe database not configured")
  const out: Lead[] = []
  for (let from = 0; from < 20000; from += 1000) {
    const r = await fetch(`${url}/rest/v1/all_leads?select=${LEAD_COLS}&order=created_at.desc`, {
      headers: proxeHeaders({ Range: `${from}-${from + 999}`, "Range-Unit": "items" }),
      cache: "no-store",
    })
    if (!r.ok) throw new Error(`PROXe read failed (${r.status})`)
    const rows = (await r.json()) as Lead[]
    out.push(...rows)
    if (rows.length < 1000) break
  }
  return out
}

// ---------- small helpers ----------

const obj = (v: unknown): Json => (v && typeof v === "object" && !Array.isArray(v) ? (v as Json) : {})
const str = (v: unknown): string => (typeof v === "string" ? v : "")

/** IST date and time, the way the team reads it. */
function ist(iso: string | null, withTime = false): string {
  if (!iso) return ""
  const d = new Date(new Date(iso).getTime() + 330 * 60_000)
  const s = d.toISOString()
  return withTime ? `${s.slice(0, 10)} ${s.slice(11, 16)} IST` : s.slice(0, 10)
}

function oneLine(s: string, max: number): string {
  const t = s.replace(/\s+/g, " ").trim()
  return t.length > max ? `${t.slice(0, max - 1)}…` : t
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

const NOT_A_NAME = new Set([
  "business", "services", "service", "enterprises", "enterprise", "solutions", "pvt", "ltd", "private", "limited",
  "the", "and", "india", "group", "company", "traders", "agency", "studio", "clinic", "hospital", "real", "estate",
])

function company(l: Lead): string {
  const uc = obj(l.unified_context)
  const c = uc.company
  if (typeof c === "string") return c
  const name = str(obj(c).name)
  return name || str(obj(uc.web).brand_name)
}

/** First two words of the person's name, unless the business name already shows them. */
function personWords(l: Lead | undefined): string[] {
  if (!l?.customer_name) return []
  const biz = company(l).toLowerCase()
  return l.customer_name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.replace(new RegExp("[^\\p{L}]", "gu"), ""))
    .filter((w) => w.length >= 3 && !NOT_A_NAME.has(w.toLowerCase()) && !biz.includes(w.toLowerCase()))
}

/** Mask what reaches the person: emails, anything phone-shaped, and their name. */
function scrub(text: string, l?: Lead): string {
  let t = text
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]")
    .replace(/\+?\d[\d\s-]{8,}\d/g, "[phone]")
  for (const w of personWords(l)) {
    t = t.replace(new RegExp("(?<!\\p{L})" + escapeRe(w) + "(?!\\p{L})", "giu"), "[name]")
  }
  return t
}

// ---------- what each lead is ----------

type Facts = {
  lead: Lead
  label: string
  direction: "inbound" | "outbound"
  source: string
  band: string
  booking: "demo" | "callback" | ""
  bookedFor: string
  quality: "good" | "bad" | "open"
  closedReason: string
  summary: string
  note: { text: string; at: string; by: string; outcome: string } | null
  noteCount: number
  nextStep: string
  noteSaysBooked: boolean
}

const BOOKED_STAGES = new Set(["Booking Made", "Demo Taken", "Proposal Sent", "Closed Won"])
const GOOD_STAGES = new Set(["Qualified", "High Intent", "Booking Made", "Demo Taken", "Proposal Sent", "Closed Won"])

function sourceOf(l: Lead): string {
  const uc = obj(l.unified_context)
  const ft = l.first_touchpoint || ""
  const attr = str(obj(uc.attribution).source)
  const web = str(obj(uc.web).source)
  if (ft === "voice") {
    if (attr === "team_call") return "outbound: team call"
    return "outbound: AI cold call"
  }
  if (ft === "meta_forms" || uc.meta_lead_form) return "inbound: Meta lead form ad"
  if (ft === "social") return "inbound: Instagram"
  if (ft === "web") {
    if (web === "hero_phone") return "inbound: website, asked for a call"
    if (web.startsWith("whatsapp")) return "inbound: website, WhatsApp button"
    if (web.startsWith("deploy_modal")) return "inbound: website, sign-up form"
    return "inbound: website"
  }
  if (ft === "whatsapp") {
    if (attr === "meta_ads" || attr === "meta_forms_clickthrough") return "inbound: WhatsApp from a Meta ad"
    if (attr === "oncall_wa") return "inbound: WhatsApp after a call"
    return "inbound: WhatsApp"
  }
  if (ft === "billing") return "inbound: billing / sign-up"
  if (ft === "manual") return "added by hand"
  return ft || "unknown"
}

function facts(l: Lead): Facts {
  const uc = obj(l.unified_context)
  const ob = obj(uc.outbound_booking)
  const isCallback =
    str(ob.kind) === "callback" ||
    str(ob.booking_type) === "callback" ||
    (!!uc.outbound_callback && str(ob.kind) !== "booking")
  const bookedish = !!l.booking_date || BOOKED_STAGES.has(l.lead_stage || "") || str(ob.kind) === "booking"
  const booking: Facts["booking"] = isCallback ? "callback" : bookedish ? "demo" : ""
  const cb = obj(uc.outbound_callback)
  const bookedFor =
    booking === "demo"
      ? [l.booking_date || str(ob.date), (l.booking_time || str(ob.time)).slice(0, 5)].filter(Boolean).join(" ")
      : booking === "callback"
        ? [str(cb.date) || str(ob.date), str(cb.time) || str(ob.time)].filter(Boolean).join(" ")
        : ""

  const notes = Array.isArray(uc.admin_notes) ? (uc.admin_notes as Json[]) : []
  const latest = notes
    .filter((n) => str(n.text).trim())
    .sort((a, b) => str(b.created_at).localeCompare(str(a.created_at)))[0]
  const note = latest
    ? {
        text: oneLine(scrub(str(latest.text), l), 300),
        at: ist(str(latest.created_at) || null),
        by: str(latest.created_by).split("@")[0],
        outcome: str(latest.outcome),
      }
    : null
  const allNoteText = notes.map((n) => str(n.text)).join(" ").toLowerCase()

  const closedReason = str(uc.closed_reason)
  const band = str(obj(uc.intent).band) || "unknown"
  const quality: Facts["quality"] =
    l.lead_stage === "Closed Lost" || !!closedReason || !!uc.not_a_fit_at
      ? "bad"
      : band === "hot" || GOOD_STAGES.has(l.lead_stage || "")
        ? "good"
        : "open"

  const sumRaw = str(uc.unified_summary) ||
    str(((obj(uc.voice).transcripts as Json[] | undefined) || []).find((t) => str(t.summary))?.summary)

  const biz = oneLine(scrub(company(l)), 50)
  return {
    lead: l,
    label: biz || `lead ${l.id.slice(0, 6)}`,
    direction: l.first_touchpoint === "voice" ? "outbound" : "inbound",
    source: sourceOf(l),
    band,
    booking,
    bookedFor,
    quality,
    closedReason: oneLine(scrub(closedReason, l), 200),
    summary: oneLine(scrub(sumRaw, l), 450),
    note,
    noteCount: notes.length,
    nextStep: oneLine(scrub(str(obj(uc.notes_intel).timeline), l), 200),
    noteSaysBooked: /\b(booked|demo (is )?(fixed|scheduled|confirmed|booked)|meeting (fixed|scheduled|booked))\b/.test(allNoteText),
  }
}

// ---------- counting ----------

function tally(rows: Facts[], pick: (f: Facts) => string): string {
  const m = new Map<string, number>()
  for (const r of rows) m.set(pick(r), (m.get(pick(r)) || 0) + 1)
  return Array.from(m.entries()).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(", ")
}

function line(label: string, rows: Facts[]): string {
  const n = (p: (f: Facts) => boolean) => rows.filter(p).length
  return (
    `- **${label}**: ${rows.length} leads (${n((f) => f.direction === "inbound")} inbound, ${n((f) => f.direction === "outbound")} outbound). ` +
    `Hot ${n((f) => f.band === "hot")}, warm ${n((f) => f.band === "warm")}, cold ${n((f) => f.band === "cold")}. ` +
    `Booked (demo or team call) ${n((f) => f.booking === "demo")} (${n((f) => f.booking === "demo" && f.direction === "inbound")} inbound, ${n((f) => f.booking === "demo" && f.direction === "outbound")} outbound). ` +
    `Callbacks set (not bookings) ${n((f) => f.booking === "callback")}. Closed as bad ${n((f) => f.quality === "bad")}.`
  )
}

/** Monday of the IST week, as YYYY-MM-DD. */
function weekOf(iso: string): string {
  const d = new Date(new Date(iso).getTime() + 330 * 60_000)
  const dow = (d.getUTCDay() + 6) % 7
  return new Date(d.getTime() - dow * DAY).toISOString().slice(0, 10)
}

// ---------- rendering ----------

function card(f: Facts): string {
  const l = f.lead
  const out = [
    `### ${f.label}`,
    `- Came in: ${ist(l.created_at, true)} · ${f.source}`,
    `- Stage: ${l.lead_stage || "unknown"} · band: ${f.band} · score ${l.lead_score ?? "?"} · quality: ${f.quality}`,
    `- Last activity: ${ist(l.last_interaction_at, true) || "none"} · last channel: ${l.last_touchpoint || "?"}`,
  ]
  if (f.booking === "demo") out.push(`- Booked (demo or team call)${f.bookedFor ? ` for ${f.bookedFor}` : ""}`)
  if (f.booking === "callback") out.push(`- Callback set${f.bookedFor ? ` for ${f.bookedFor}` : ""} (a callback, not a booking)`)
  if (f.summary) out.push(`- Summary: ${f.summary}`)
  if (f.note) out.push(`- Latest team note (${f.note.at}${f.note.by ? `, ${f.note.by}` : ""}${f.note.outcome ? `, ${f.note.outcome}` : ""}; ${f.noteCount} note${f.noteCount === 1 ? "" : "s"} in all): ${f.note.text}`)
  if (f.noteSaysBooked && f.booking !== "demo") out.push(`- A team note mentions a booking or demo, but no booking is saved on the lead`)
  if (f.nextStep) out.push(`- Next step from the notes: ${f.nextStep}`)
  if (f.closedReason) out.push(`- Why it was closed: ${f.closedReason}`)
  return out.join("\n")
}

const GROUPS: Record<string, { title: string; pick: (f: Facts) => boolean }> = {
  hot: { title: "Hot leads", pick: (f) => f.band === "hot" },
  warm: { title: "Warm leads", pick: (f) => f.band === "warm" },
  booked: { title: "Booked: demo or team call (callbacks not included)", pick: (f) => f.booking === "demo" },
  callbacks: { title: "Callbacks set (not bookings)", pick: (f) => f.booking === "callback" },
  good: { title: "Good leads (hot, or qualified and beyond)", pick: (f) => f.quality === "good" },
  bad: { title: "Closed as bad or not a fit", pick: (f) => f.quality === "bad" },
  inbound: { title: "Inbound leads", pick: (f) => f.direction === "inbound" },
  outbound: { title: "Outbound leads", pick: (f) => f.direction === "outbound" },
  notes: { title: "Leads with team notes", pick: (f) => f.noteCount > 0 },
  recent: { title: "Came in during the last 7 days", pick: (f) => Date.now() - new Date(f.lead.created_at).getTime() < 7 * DAY },
  all: { title: "All leads", pick: () => true },
}

function md(body: string): Response {
  return new Response(body, { headers: { ...HEADERS, "Content-Type": "text/markdown; charset=utf-8" } })
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const part = url.searchParams.get("part") || "overview"
  const base = `${url.origin}/api/public/proxe-brief`
  const now = new Date().toISOString()

  let leads: Lead[]
  try {
    leads = await allLeads()
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502, headers: HEADERS })
  }
  const all = leads.map(facts)
  const first = leads.reduce((m, l) => (l.created_at < m ? l.created_at : m), leads[0]?.created_at || now)
  const windowLine = `Data window: ${ist(first)} to ${ist(now, true)} (all times IST). Read live from the BCON PROXe database when this page was opened.`

  if (part === "leads") {
    const g = url.searchParams.get("group") || "recent"
    const group = GROUPS[g] || GROUPS.recent
    const rows = all.filter(group.pick)
    const pages = Math.max(1, Math.ceil(rows.length / PAGE))
    const page = Math.min(pages, Math.max(1, Number(url.searchParams.get("page")) || 1))
    const slice = rows.slice((page - 1) * PAGE, page * PAGE)
    const nav = pages > 1
      ? `Page ${page} of ${pages}.${page < pages ? ` Next: ${base}?part=leads&group=${g}&page=${page + 1}` : ""}`
      : "All on this page."
    return md([
      `# PROXe leads: ${group.title} (${rows.length})`,
      windowLine,
      `Newest first. Names, phones and emails are masked. ${nav}`,
      "",
      ...slice.map(card),
      "",
      nav,
    ].join("\n\n"))
  }

  if (part === "conversations") {
    let msgs: Message[]
    try {
      const r = await fetch(
        `${process.env.PROXE_DB_URL}/rest/v1/conversations?select=lead_id,channel,sender,content,created_at&order=created_at.desc&limit=300`,
        { headers: proxeHeaders(), cache: "no-store" },
      )
      if (!r.ok) throw new Error(`conversations read failed (${r.status})`)
      msgs = (await r.json()) as Message[]
    } catch (e) {
      return Response.json({ error: (e as Error).message }, { status: 502, headers: HEADERS })
    }
    const byId = new Map(all.map((f) => [f.lead.id, f]))
    const oldest = msgs[msgs.length - 1]?.created_at || null
    return md([
      `# PROXe: latest ${msgs.length} messages`,
      `From ${ist(oldest, true)} to ${ist(msgs[0]?.created_at || null, true)}. Newest first. Each line: time, channel, lead (business), who spoke, message. Names, phones and emails are masked.`,
      "",
      ...msgs.map((m) => {
        const f = byId.get(m.lead_id || "")
        return `- ${ist(m.created_at, true)} · ${m.channel || ""} · ${f ? f.label : "?"} · ${m.sender || ""}: ${oneLine(scrub(m.content || "", f?.lead), 350)}`
      }),
    ].join("\n"))
  }

  // ----- overview -----
  const ctx = await readContext({ namespaces: ["brief"] })
  const row = "error" in ctx ? undefined : ctx.blocks.find((b) => b.scope === "proxe_open")
  const story = row?.summary_md.trim()
    ? `${row.summary_md.trim()}\n\n_(Story written ${ist(row.fetched_at)}.)_`
    : "_The written story has not been added yet._"

  const since = (days: number) => all.filter((f) => Date.now() - new Date(f.lead.created_at).getTime() < days * DAY)
  const months = Array.from(new Set(all.map((f) => ist(f.lead.created_at).slice(0, 7)))).sort().reverse()
  const weeks = Array.from(new Set(all.map((f) => weekOf(f.lead.created_at)))).sort().reverse().slice(0, 8)
  const inbound = all.filter((f) => f.direction === "inbound")
  const outbound = all.filter((f) => f.direction === "outbound")
  const notedBooked = all.filter((f) => f.noteSaysBooked && f.booking !== "demo")
  const links = Object.entries(GROUPS)
    .map(([k, g]) => `- ${g.title} (${all.filter(g.pick).length}): ${base}?part=leads&group=${k}`)
    .join("\n")

  return md([
    `# BCON and PROXe: where we stand`,
    windowLine,
    `Open version: no prices, costs or revenue, and no lead names, phones or emails. The story below is written by hand; every number and list is live.`,
    "",
    `## How to read the lead numbers`,
    `- **Inbound** = the business came to PROXe (Meta lead form ad, website, WhatsApp, Instagram). **Outbound** = we reached them first (AI cold caller or the team dialer).`,
    `- **Band** = PROXe's own read of intent: hot, warm or cold.`,
    `- **Booked** = a demo or a team call was booked with the lead and saved on it. **A callback is not a booking**: when the AI caller or the team sets "call me back at 4", it is counted under callbacks only.`,
    `- **Bad** = closed lost, or closed with a reason, or marked not a fit.`,
    "",
    `## Lead numbers, live`,
    line("All time", all),
    line("Last 7 days", since(7)),
    line("Last 30 days", since(30)),
    "",
    `### By month (when the lead came in)`,
    ...months.map((m) => line(m, all.filter((f) => ist(f.lead.created_at).startsWith(m)))),
    "",
    `### By week, last 8 weeks (week starting Monday)`,
    ...weeks.map((w) => line(`Week of ${w}`, all.filter((f) => weekOf(f.lead.created_at) === w))),
    "",
    `### Where they came from`,
    `- Inbound (${inbound.length}): ${tally(inbound, (f) => f.source.replace("inbound: ", ""))}.`,
    `- Outbound (${outbound.length}): ${tally(outbound, (f) => f.source.replace("outbound: ", ""))}.`,
    `- Stage today: ${tally(all, (f) => f.lead.lead_stage || "unknown")}.`,
    "",
    `### Team notes`,
    `- ${all.filter((f) => f.noteCount > 0).length} leads have team call notes. ${all.filter((f) => f.nextStep).length} have a next step written from the notes.`,
    `- ${notedBooked.length} leads have a team note that mentions a booking or demo but no booking saved on the lead${notedBooked.length ? `: ${notedBooked.slice(0, 15).map((f) => f.label).join("; ")}` : ""}.`,
    "",
    `## Lead lists (short pages, ${PAGE} cards each)`,
    links,
    `- Latest 300 messages across WhatsApp, web chat, voice and Instagram: ${base}?part=conversations`,
    "",
    `## The 15 newest leads`,
    "",
    all.slice(0, 15).map(card).join("\n\n"),
    "",
    "---",
    "",
    story,
  ].join("\n"))
}
