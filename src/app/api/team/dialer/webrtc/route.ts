import { getViewer, unauthorized } from "@/lib/team";
import { vobizConfigured } from "@/lib/dialer/config";
import { actorFor } from "@/lib/dialer/line";
import { browserLogin, turnOff, turnOn } from "@/lib/dialer/webrtc";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Browser calling for the signed-in person only.
 * GET: their browser sign-in, if it is on. POST { action: "on" | "off" }.
 * The sign-in never goes to anyone but its own person's dialer.
 */
export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return unauthorized();
  const actor = await actorFor(viewer);
  if (!actor) return Response.json({ on: false });
  const login = await browserLogin(actor.id);
  return Response.json(login ? { on: true, ...login } : { on: false }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const viewer = await getViewer();
  if (!viewer) return unauthorized();
  if (!vobizConfigured()) return Response.json({ error: "The dialer is not connected to Vobiz yet." }, { status: 503 });
  const actor = await actorFor(viewer);
  if (!actor) return Response.json({ error: "Dialer is not set up for this login." }, { status: 409 });
  const b = await req.json().catch(() => null) as { action?: string } | null;
  try {
    if (b?.action === "off") {
      await turnOff(actor.id);
      return Response.json({ on: false });
    }
    if (b?.action !== "on") return Response.json({ error: "Say on or off." }, { status: 400 });
    const login = await turnOn(actor);
    return Response.json({ on: true, ...login }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return Response.json({ error: "Vobiz said no: " + (e as Error).message.slice(0, 200) }, { status: 502 });
  }
}
