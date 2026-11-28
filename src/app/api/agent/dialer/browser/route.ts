import { hookOk, vobizParams } from "@/lib/dialer/config";
import { dialPending, openSession, roomXml } from "@/lib/dialer/line";
import { memberByEndpoint } from "@/lib/dialer/webrtc";
import { speak, xml } from "@/lib/dialer/vobiz";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Answer URL of the browser application: a person's dialer, calling from the
 * browser (WebRTC), opens their line here, the same as picking up their phone
 * does on api/agent/dialer/agent. The lead that was waiting is dialled at once.
 */
export async function POST(req: Request) {
  if (!hookOk(req)) return new Response("forbidden", { status: 403 });
  const p = await vobizParams(req);
  const callUuid = p("CallUUID");
  const member = await memberByEndpoint(p("From"), p("CallerName"));
  if (!member || !callUuid) {
    console.error("[dialer] browser leg with no person", p("From"), p("CallerName"));
    return xml(speak("Sorry, the dialer could not open your line.") + "<Hangup/>");
  }
  const sessionId = await openSession(member, callUuid);
  if (sessionId) await dialPending(member, sessionId).catch((e) => console.error("[dialer] pending", (e as Error).message));
  return xml(roomXml(member, "Connecting."));
}

export const GET = POST;
