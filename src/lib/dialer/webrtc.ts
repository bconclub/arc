// Browser calling: one Vobiz SIP endpoint per person, made when they turn on
// "Call from this browser" on the dialer. SERVER ONLY.
//
// The endpoint's password is made here (random), kept encrypted in
// dialer_settings (key webrtc:<member id>) and handed only to that person's
// own signed-in dialer, which signs in to Vobiz with it. Nobody types it.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto"
import { hookUrl } from "./config"
import { db, memberById, type DialerMember } from "./members"
import { BROWSER_APP_NAME, createEndpoint, deleteEndpoint, ensureApplication } from "./vobiz"

type Stored = { endpoint_id: string; username: string; secret: string; at: string }
export type BrowserLogin = { username: string; password: string }

const KEY = (memberId: string) => `webrtc:${memberId}`

function cipherKey() {
  const s = process.env.SESSION_SECRET
  if (!s) throw new Error("SESSION_SECRET is not set.")
  return createHash("sha256").update("dialer-webrtc:" + s).digest()
}
function seal(plain: string) {
  const iv = randomBytes(12)
  const c = createCipheriv("aes-256-gcm", cipherKey(), iv)
  const body = Buffer.concat([c.update(plain, "utf8"), c.final()])
  return [iv, c.getAuthTag(), body].map((b) => b.toString("base64url")).join(".")
}
function open(sealed: string) {
  const [iv, tag, body] = sealed.split(".").map((p) => Buffer.from(p, "base64url"))
  const d = createDecipheriv("aes-256-gcm", cipherKey(), iv)
  d.setAuthTag(tag)
  return Buffer.concat([d.update(body), d.final()]).toString("utf8")
}

async function stored(memberId: string): Promise<Stored | null> {
  const { data } = await db.from("dialer_settings").select("value").eq("key", KEY(memberId)).maybeSingle()
  const v = data?.value as Stored | undefined
  return v?.endpoint_id && v.username && v.secret ? v : null
}

/** The person's browser sign-in, if they turned browser calling on. */
export async function browserLogin(memberId: string): Promise<BrowserLogin | null> {
  const s = await stored(memberId)
  if (!s) return null
  try { return { username: s.username, password: open(s.secret) } } catch { return null }
}

/** Turn browser calling on for one person: their own Vobiz endpoint on the browser application. */
export async function turnOn(member: DialerMember): Promise<BrowserLogin> {
  const have = await browserLogin(member.id)
  if (have) return have
  const appId = await ensureApplication(hookUrl("browser"), hookUrl("hangup"), BROWSER_APP_NAME)
  const password = randomBytes(18).toString("base64url")
  // Letters and digits only (Vobiz rule); unique per person.
  const wanted = "arc" + member.id.replace(/-/g, "").slice(0, 12)
  const made = await createEndpoint({ username: wanted, password, alias: `ARC ${member.name}`.slice(0, 40), appId })
  await db.from("dialer_settings").upsert({
    key: KEY(member.id),
    value: { endpoint_id: made.endpointId, username: made.username, secret: seal(password), at: new Date().toISOString() },
    updated_at: new Date().toISOString(),
  })
  return { username: made.username, password }
}

export async function turnOff(memberId: string) {
  const s = await stored(memberId)
  if (s) await deleteEndpoint(s.endpoint_id)
  await db.from("dialer_settings").delete().eq("key", KEY(memberId))
}

/** Whose browser placed this leg: Vobiz posts the endpoint as From (sip:username@...) or CallerName. */
export async function memberByEndpoint(...fields: string[]): Promise<DialerMember | null> {
  const said = fields.join(" ").toLowerCase()
  if (!said.trim()) return null
  const { data } = await db.from("dialer_settings").select("key,value").like("key", "webrtc:%").limit(200)
  for (const r of (data || []) as { key: string; value: Stored }[]) {
    const u = String(r.value?.username || "").toLowerCase()
    if (u && new RegExp(`(^|[^a-z0-9])${u}([^a-z0-9]|$)`).test(said)) return memberById(r.key.slice("webrtc:".length))
  }
  return null
}
