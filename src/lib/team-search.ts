// Keyword search for the sales playbook: forgiving on word endings, knows the
// words the team actually types ("price" finds Pricing, "fb ads" finds Ads we
// run), and ranks partial matches instead of returning nothing.

/** Groups of words that mean the same thing to a caller. */
const SYNONYMS: string[][] = [
  ["price", "pricing", "cost", "fee", "charge", "rate", "plan", "package", "expensive", "costly", "budget", "rupee", "₹", "discount", "offer", "gst", "billing", "payment", "pay"],
  ["demo", "walkthrough", "meeting", "founder", "presentation"],
  ["trial", "free", "try", "onboarding", "signup", "sign up", "setup"],
  ["ad", "ads", "creative", "meta", "facebook", "fb", "instagram", "insta", "video", "hook", "campaign"],
  ["script", "opening", "opener", "pitch", "intro", "first line", "what to say"],
  ["objection", "rebuttal", "pushback", "not interested", "busy", "call later", "send details"],
  ["feedback", "report", "coaching", "review"],
  ["lead", "enquiry", "inquiry", "prospect", "customer"],
  ["whatsapp", "wa", "message", "bulk"],
  ["call", "dial", "dialer", "dialler", "phone", "calling", "voice"],
  ["competitor", "wati", "interakt", "aisensy", "compare", "comparison", "vs", "versus", "other tool"],
  ["seat", "user", "login", "team member"],
  ["minute", "min", "voice minute"],
  ["rule", "commandment", "101", "note format", "next step"],
  ["link", "url", "share", "send"],
  ["clinic", "doctor", "hospital", "healthcare"],
  ["real estate", "realestate", "builder", "property", "plots"],
  ["coaching", "academy", "institute", "tuition", "school"],
]

/** Trim common English endings so "prices", "pricing" and "priced" meet "pric". */
export function stem(w: string): string {
  if (w.length <= 4) return w
  for (const end of ["ings", "ing", "ies", "ied", "es", "ed", "s", "e"]) {
    if (w.endsWith(end) && w.length - end.length >= 3) return end === "ies" || end === "ied" ? w.slice(0, -3) + "y" : w.slice(0, -end.length)
  }
  return w
}

/** Filler words people type that should not decide a match. */
const STOP = new Set(["a", "an", "the", "is", "it", "its", "to", "for", "of", "on", "in", "and", "or", "how", "what", "when", "which", "do", "does", "did", "i", "we", "you", "they", "he", "she", "my", "our", "your", "their", "me", "say", "said", "line", "much", "many", "about", "with", "can", "should", "if", "this", "that", "be", "are", "was"])

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ऀ-෿₹\s]/g, " ").replace(/\s+/g, " ").trim()

/** Every form a query word may take: itself, its stem, and its synonyms. */
function variants(word: string): string[] {
  const out = new Set([word, stem(word)])
  for (const group of SYNONYMS) {
    if (group.some((g) => g === word || stem(g) === stem(word))) for (const g of group) { out.add(g); out.add(stem(g)) }
  }
  return Array.from(out).filter(Boolean)
}

/** Does the text contain this form? Short forms (ai, wa, fb) must be whole words. */
function has(text: string, form: string): boolean {
  if (form.length < 3) return new RegExp(`(^|\\s)${form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\s|$)`).test(text)
  return text.includes(form)
}

export type Searchable = { title: string; body: string; when_to_share: string | null; url: string | null; tags: string[]; section: string }

/**
 * Score an entry for a query. 0 = leave it out. Title hits count most, then
 * tags and section name, then body. Most of the words must match, so a
 * long or slightly wrong query still finds the right card.
 */
export function scoreEntry(e: Searchable, query: string, sectionLabel = ""): number {
  const all = norm(query).split(" ").filter(Boolean)
  const kept = all.filter((w) => !STOP.has(w))
  const words = kept.length ? kept : all
  if (!words.length) return 0
  const title = norm(e.title)
  const meta = norm([e.tags.join(" "), e.section, sectionLabel].join(" "))
  const body = norm([e.body, e.when_to_share || "", e.url || ""].join(" "))
  const phrase = norm(query)
  let score = 0, hit = 0
  for (const w of words) {
    const forms = variants(w)
    const exact = (t: string) => has(t, w) || has(t, stem(w))
    const syn = (t: string) => forms.some((f) => has(t, f))
    // Best tier wins: the exact word beats a synonym, the title beats the section, the section beats the body.
    const best = Math.max(
      exact(title) ? 12 : syn(title) ? 8 : 0,
      exact(meta) ? 10 : syn(meta) ? 5 : 0,
      exact(body) ? 3 : syn(body) ? 2 : 0,
    )
    if (best) { score += best; hit++ }
  }
  const need = words.length <= 2 ? words.length : Math.ceil(words.length * 0.6)
  if (hit < need) return 0
  if (hit === words.length) score += 10
  if (words.length > 1 && (title.includes(phrase) || body.includes(phrase))) score += 15
  return score
}
