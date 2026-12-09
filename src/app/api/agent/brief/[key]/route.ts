// The PROXe briefing: one link any chat agent can open to learn where BCON and
// PROXe stand, with the leads read live from the BCON PROXe database.
//
// GET /api/agent/brief/<key>                     overview: story + live numbers + latest leads
// GET /api/agent/brief/<key>?part=leads          every lead, one line each
// GET /api/agent/brief/<key>?part=conversations  the latest messages, newest first
// GET /api/agent/brief/<key>?format=json         the same data as JSON
//
// Auth: the key in the path must equal ARC_BRIEF_KEY. A pasted link is the whole
// point (chat apps can't send headers), so the key is the credential, like
// time/<key>. Fail closed: with no ARC_BRIEF_KEY set nothing is served.
//
// The written story lives in agent_context (namespace "brief"), not in this
// public repo. Phone numbers are cut to their last 4 digits and emails are left
// out, so a forwarded link leaks as little as possible.
//
// Lives under /api/agent/* so the session-cookie middleware already exempts it.
import { timingSafeEqual } from "crypto"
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
  phone: string | null
  first_touchpoint: string | null
  last_touchpoint: string | null
  brand: string | null
  lead_stage: string | null
  lead_score: number | null
  status: string | null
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

function keyOk(given: string): boolean {
  const want = process.env.ARC_BRIEF_KEY
  if (!want || want.length < 24) return false
  const a = Buffer.from(given)
  const b = Buffer.from(want)
  return a.length === b.length && timingSafeEqual(a, b)
}

async function proxeRest<T>(path: string): Promise<T[]> {
  const url = process.env.PROXE_DB_URL, key = process.env.PROXE_DB_SERVICE_KEY
  if (!url || !key) throw new Error("PROXe database not configured")
  const out: T[] = []
  // PostgREST caps a page at 1000 rows; walk the range until a short page.
  for (let from = 0; from < 20000; from += 1000) {
    const r = await fetch(`${url}/rest/v1/${path}`, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Range: `${from}-${from + 999}`,
        "Range-Unit": "items",
      },
      cache: "no-store",
    })
    if (!r.ok) throw new Error(`PROXe read failed (${r.status})`)
    const rows = (await r.json()) as T[]
    out.push(...rows)
    if (rows.length < 1000) break
  }
  return out
}

const LEAD_COLS =
  "id,customer_name,phone,first_touchpoint,last_touchpoint,brand,lead_stage,lead_score,status,created_at,last_interaction_at,booking_date,unified_context"

function last4(p: string | null): string {
  const d = (p || "").replace(/\D/g, "")
  return d.length >= 4 ? `…${d.slice(-4)}` : ""
}

function oneLine(s: unknown, max: number): string {
  if (typeof s !== "string") return ""
  const t = s.replace(/\s+/g, " ").replace(/\|/g, "/").trim()
  return t.length > max ? `${t.slice(0, max - 1)}…` : t
}

function day(iso: string | null): string {
  return iso ? iso.slice(0, 10) : ""
}

function leadSummary(l: Lead): string {
  const uc = l.unified_context || {}
  const s = uc.unified_summary
  if (typeof s === "string" && s.trim()) return s
  const voice = uc.voice as { transcripts?: { summary?: string }[] } | undefined
  const vs = voice?.transcripts?.find((t) => t.summary)?.summary
  return vs || ""
}

function leadCompany(l: Lead): string {
  const uc = l.unified_context || {}
  const web = uc.web as { brand_name?: string } | undefined
  const c = uc.company
  if (typeof c === "string") return c
  if (c && typeof c === "object" && "name" in c) return String((c as { name: unknown }).name || "")
  return web?.brand_name || ""
}

function counts(rows: Lead[], pick: (l: Lead) => string | null): string {
  const m = new Map<string, number>()
  for (const r of rows) {
    const k = pick(r) || "unknown"
    m.set(k, (m.get(k) || 0) + 1)
  }
  return Array.from(m.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([k, n]) => `${k} ${n}`)
    .join(", ")
}

function leadLine(l: Lead, summaryMax: number): string {
  return [
    day(l.created_at),
    oneLine(l.customer_name, 40) || "(no name)",
    oneLine(leadCompany(l), 40),
    last4(l.phone),
    l.brand || "",
    l.first_touchpoint || "",
    l.lead_stage || "",
    l.lead_score ?? "",
    day(l.last_interaction_at),
    oneLine(leadSummary(l), summaryMax),
  ].join(" | ")
}

const LEAD_HEADER =
  "created | name | business | phone | brand | first channel | stage | score | last activity | summary\n" +
  "---|---|---|---|---|---|---|---|---|---"

function numbers(leads: Lead[]): string {
  const now = Date.now()
  const since = (days: number) =>
    leads.filter((l) => now - new Date(l.created_at).getTime() < days * 86400_000).length
  const byMonth = counts(leads, (l) => l.created_at.slice(0, 7))
  const won = leads.filter((l) => l.lead_stage === "Closed Won").length
  const booked = leads.filter((l) => l.lead_stage === "Booking Made" || l.booking_date).length
  const first = leads.reduce((m, l) => (l.created_at < m ? l.created_at : m), leads[0]?.created_at || "")
  return [
    `- Total leads: **${leads.length}** (first one ${day(first)}). New in the last 7 days: ${since(7)}. Last 30 days: ${since(30)}.`,
    `- Closed won: ${won}. Demos or calls booked (stage or booking date): ${booked}.`,
    `- By stage: ${counts(leads, (l) => l.lead_stage)}.`,
    `- By first channel: ${counts(leads, (l) => l.first_touchpoint)}.`,
    `- By brand tag: ${counts(leads, (l) => l.brand)}.`,
    `- By month created: ${byMonth}.`,
  ].join("\n")
}

export async function GET(req: Request, { params }: { params: { key: string } }) {
  if (!keyOk(params.key || "")) {
    return Response.json({ error: "not found" }, { status: 404, headers: HEADERS })
  }

  const url = new URL(req.url)
  const part = url.searchParams.get("part") || "overview"
  const asJson = url.searchParams.get("format") === "json"
  const base = `${url.origin}/api/agent/brief/${params.key}`
  const stamp = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC"

  let leads: Lead[]
  try {
    leads = await proxeRest<Lead>(`all_leads?select=${LEAD_COLS}&order=created_at.desc`)
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502, headers: HEADERS })
  }

  if (part === "leads") {
    if (asJson) {
      return Response.json(
        {
          generated_at: stamp,
          count: leads.length,
          leads: leads.map((l) => ({
            created: day(l.created_at), name: l.customer_name, business: leadCompany(l),
            phone_last4: last4(l.phone), brand: l.brand, first_channel: l.first_touchpoint,
            last_channel: l.last_touchpoint, stage: l.lead_stage, score: l.lead_score,
            last_activity: day(l.last_interaction_at), booking_date: l.booking_date,
            summary: leadSummary(l),
          })),
        },
        { headers: HEADERS },
      )
    }
    const body = [
      `# PROXe: every lead (${leads.length})`,
      `_Live from the BCON PROXe database, ${stamp}. Newest first. Phones show the last 4 digits only._`,
      "",
      LEAD_HEADER,
      ...leads.map((l) => leadLine(l, 300)),
    ].join("\n")
    return new Response(body, { headers: { ...HEADERS, "Content-Type": "text/markdown; charset=utf-8" } })
  }

  if (part === "conversations") {
    let msgs: Message[] = []
    try {
      const r = await fetch(
        `${process.env.PROXE_DB_URL}/rest/v1/conversations?select=lead_id,channel,sender,content,created_at&order=created_at.desc&limit=400`,
        {
          headers: { apikey: process.env.PROXE_DB_SERVICE_KEY!, Authorization: `Bearer ${process.env.PROXE_DB_SERVICE_KEY}` },
          cache: "no-store",
        },
      )
      if (!r.ok) throw new Error(`conversations read failed (${r.status})`)
      msgs = (await r.json()) as Message[]
    } catch (e) {
      return Response.json({ error: (e as Error).message }, { status: 502, headers: HEADERS })
    }
    const names = new Map(leads.map((l) => [l.id, oneLine(l.customer_name, 30) || "(no name)"]))
    if (asJson) return Response.json({ generated_at: stamp, messages: msgs.map((m) => ({ ...m, lead: names.get(m.lead_id || "") })) }, { headers: HEADERS })
    const body = [
      `# PROXe: latest ${msgs.length} messages`,
      `_Live, ${stamp}. Newest first. Each line: time, channel, lead, who spoke, message (cut to 400 characters)._`,
      "",
      ...msgs.map(
        (m) =>
          `- ${m.created_at.slice(0, 16).replace("T", " ")} · ${m.channel || ""} · ${names.get(m.lead_id || "") || "?"} · ${m.sender || ""}: ${oneLine(m.content, 400)}`,
      ),
    ].join("\n")
    return new Response(body, { headers: { ...HEADERS, "Content-Type": "text/markdown; charset=utf-8" } })
  }

  // Overview.
  const ctx = await readContext({ namespaces: ["brief"] })
  const blocks = ("error" in ctx ? [] : ctx.blocks).filter((b) => b.scope !== "proxe_open")
  const order = ["proxe", "status", "global"]
  blocks.sort((a, b) => {
    const ia = order.indexOf(a.scope), ib = order.indexOf(b.scope)
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib)
  })
  const story = blocks
    .filter((b) => b.summary_md.trim())
    .map((b) => `${b.summary_md.trim()}\n\n_(Written ${day(b.fetched_at)}.)_`)
    .join("\n\n---\n\n")

  if (asJson) {
    return Response.json(
      { generated_at: stamp, story_md: story, numbers_md: numbers(leads), latest_leads: leads.slice(0, 60).map((l) => leadLine(l, 200)) },
      { headers: HEADERS },
    )
  }

  const body = [
    `# BCON and PROXe: where we stand`,
    `_Generated ${stamp}. The written story below is updated by hand; the lead numbers and lists are read live every time this link is opened._`,
    "",
    `More from the same link:`,
    `- Every lead, one line each: ${base}?part=leads`,
    `- Latest 400 messages across WhatsApp, web, voice and Instagram: ${base}?part=conversations`,
    `- Any of these as JSON: add \`format=json\``,
    "",
    story || "_The written story has not been added yet._",
    "",
    `## PROXe's own leads, live`,
    `These are the businesses that came to PROXe itself (BCON's own sales pipeline), from the BCON PROXe database. Client brands' leads live in their own databases and are not in these numbers.`,
    "",
    numbers(leads),
    "",
    `### Latest 60 leads`,
    `_Phones show the last 4 digits only._`,
    "",
    LEAD_HEADER,
    ...leads.slice(0, 60).map((l) => leadLine(l, 220)),
  ].join("\n")

  return new Response(body, { headers: { ...HEADERS, "Content-Type": "text/markdown; charset=utf-8" } })
}
