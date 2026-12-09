// The open PROXe briefing: no key, so any chat can read it from a pasted link.
//
// GET /api/public/proxe-brief                      overview: story + live lead numbers + latest leads
// GET /api/public/proxe-brief?part=leads           every lead, one line each
// GET /api/public/proxe-brief?part=conversations   the latest messages, newest first
//
// Open on purpose (Z, 9 Dec 2026): everything except money and lead contact
// details. So, unlike /api/agent/brief/<key>:
//   - the story is the "proxe_open" row in agent_context (no prices, costs or revenue)
//   - leads show the business, never the person's name, phone or email
//   - summaries and messages have the lead's name, emails and phone numbers masked
// Lives under /api/public/* so the session-cookie middleware lets it through.
import { readContext } from "@/lib/arc/agent-context"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 60

const HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
}

type Lead = {
  id: string
  customer_name: string | null
  first_touchpoint: string | null
  brand: string | null
  lead_stage: string | null
  lead_score: number | null
  created_at: string
  last_interaction_at: string | null
  booking_date: string | null
  unified_context: Record<string, unknown> | null
}

type Message = {
  lead_id: string | null
  channel: string | null
  sender: string | null
  content: string | null
  created_at: string
}

const LEAD_COLS =
  "id,customer_name,first_touchpoint,brand,lead_stage,lead_score,created_at,last_interaction_at,booking_date,unified_context"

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

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

const NOT_A_NAME = new Set([
  "business", "services", "service", "enterprises", "enterprise", "solutions", "pvt", "ltd", "private", "limited",
  "the", "and", "india", "group", "company", "traders", "agency", "studio", "clinic", "hospital", "real", "estate",
])

/**
 * The words of the lead's name that point at the person: the first two words,
 * unless they are also in the business name (then the business label already
 * shows them, and Z said business names stay) or are ordinary business words.
 */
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

function oneLine(s: string, max: number): string {
  const t = s.replace(/\s+/g, " ").replace(/\|/g, "/").trim()
  return t.length > max ? `${t.slice(0, max - 1)}…` : t
}

function day(iso: string | null): string {
  return iso ? iso.slice(0, 10) : ""
}

function company(l: Lead): string {
  const uc = l.unified_context || {}
  const c = uc.company
  if (typeof c === "string") return c
  if (c && typeof c === "object" && "name" in c) return String((c as { name: unknown }).name || "")
  const web = uc.web as { brand_name?: string } | undefined
  return web?.brand_name || ""
}

function summary(l: Lead): string {
  const uc = l.unified_context || {}
  const s = uc.unified_summary
  if (typeof s === "string" && s.trim()) return s
  const voice = uc.voice as { transcripts?: { summary?: string }[] } | undefined
  return voice?.transcripts?.find((t) => t.summary)?.summary || ""
}

/** The label a lead goes by here: its business, scrubbed, or a short id. */
function label(l: Lead): string {
  const biz = oneLine(scrub(company(l)), 40)
  return biz || `lead ${l.id.slice(0, 6)}`
}

function counts(rows: Lead[], pick: (l: Lead) => string | null): string {
  const m = new Map<string, number>()
  for (const r of rows) m.set(pick(r) || "unknown", (m.get(pick(r) || "unknown") || 0) + 1)
  return Array.from(m.entries()).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(", ")
}

function leadLine(l: Lead, max: number): string {
  return [
    day(l.created_at), label(l), l.brand || "", l.first_touchpoint || "", l.lead_stage || "",
    l.lead_score ?? "", day(l.last_interaction_at), oneLine(scrub(summary(l), l), max),
  ].join(" | ")
}

const LEAD_HEADER =
  "created | business (or lead id) | brand | first channel | stage | score | last activity | summary\n---|---|---|---|---|---|---|---"

function md(body: string): Response {
  return new Response(body, { headers: { ...HEADERS, "Content-Type": "text/markdown; charset=utf-8" } })
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const part = url.searchParams.get("part") || "overview"
  const base = `${url.origin}/api/public/proxe-brief`
  const stamp = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC"

  let leads: Lead[]
  try {
    leads = await allLeads()
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502, headers: HEADERS })
  }

  if (part === "leads") {
    return md([
      `# PROXe: every lead (${leads.length})`,
      `_Live from the BCON PROXe database, ${stamp}. Newest first. Names, phones and emails are left out._`,
      "",
      LEAD_HEADER,
      ...leads.map((l) => leadLine(l, 300)),
    ].join("\n"))
  }

  if (part === "conversations") {
    let msgs: Message[]
    try {
      const r = await fetch(
        `${process.env.PROXE_DB_URL}/rest/v1/conversations?select=lead_id,channel,sender,content,created_at&order=created_at.desc&limit=400`,
        { headers: proxeHeaders(), cache: "no-store" },
      )
      if (!r.ok) throw new Error(`conversations read failed (${r.status})`)
      msgs = (await r.json()) as Message[]
    } catch (e) {
      return Response.json({ error: (e as Error).message }, { status: 502, headers: HEADERS })
    }
    const byId = new Map(leads.map((l) => [l.id, l]))
    return md([
      `# PROXe: latest ${msgs.length} messages`,
      `_Live, ${stamp}. Newest first. Each line: time, channel, lead, who spoke, message (cut to 400 characters). Names, phones and emails are masked._`,
      "",
      ...msgs.map((m) => {
        const l = byId.get(m.lead_id || "")
        return `- ${m.created_at.slice(0, 16).replace("T", " ")} · ${m.channel || ""} · ${l ? label(l) : "?"} · ${m.sender || ""}: ${oneLine(scrub(m.content || "", l), 400)}`
      }),
    ].join("\n"))
  }

  const ctx = await readContext({ namespaces: ["brief"] })
  const row = "error" in ctx ? undefined : ctx.blocks.find((b) => b.scope === "proxe_open")
  const story = row?.summary_md.trim()
    ? `${row.summary_md.trim()}\n\n_(Written ${day(row.fetched_at)}.)_`
    : "_The written story has not been added yet._"

  const now = Date.now()
  const since = (d: number) => leads.filter((l) => now - new Date(l.created_at).getTime() < d * 86400_000).length
  const first = leads.reduce((m, l) => (l.created_at < m ? l.created_at : m), leads[0]?.created_at || "")

  return md([
    `# BCON and PROXe: where we stand`,
    `_Generated ${stamp}. The written story is updated by hand; the lead numbers and lists are read live every time this link is opened. Open version: no prices, costs or revenue, and no lead names, phones or emails._`,
    "",
    `More from the same link:`,
    `- Every lead, one line each: ${base}?part=leads`,
    `- Latest 400 messages across WhatsApp, web, voice and Instagram: ${base}?part=conversations`,
    "",
    story,
    "",
    `## PROXe's own leads, live`,
    `These are the businesses that came to PROXe itself (BCON's own sales pipeline), from the BCON PROXe database. Client brands' leads live in their own databases and are not in these numbers.`,
    "",
    `- Total leads: **${leads.length}** (first one ${day(first)}). New in the last 7 days: ${since(7)}. Last 30 days: ${since(30)}.`,
    `- Closed won: ${leads.filter((l) => l.lead_stage === "Closed Won").length}. Demos or calls booked (stage or booking date): ${leads.filter((l) => l.lead_stage === "Booking Made" || l.booking_date).length}.`,
    `- By stage: ${counts(leads, (l) => l.lead_stage)}.`,
    `- By first channel: ${counts(leads, (l) => l.first_touchpoint)}.`,
    `- By brand tag: ${counts(leads, (l) => l.brand)}.`,
    `- By month created: ${counts(leads, (l) => l.created_at.slice(0, 7))}.`,
    "",
    `### Latest 60 leads`,
    "",
    LEAD_HEADER,
    ...leads.slice(0, 60).map((l) => leadLine(l, 220)),
  ].join("\n"))
}
