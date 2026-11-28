"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Call from this browser (WebRTC), client side. When it is on, the dialer
 * opens the person's line from the browser instead of ringing their phone:
 * the browser calls Vobiz, Vobiz puts it in their room
 * (api/agent/dialer/browser) and the lead is dialled into it. Headset or
 * laptop mic and speaker. The choice is kept per browser.
 */
export type BrowserPhoneStatus = "off" | "starting" | "ready" | "error";
export type BrowserPhone = {
  status: BrowserPhoneStatus
  error: string
  inCall: boolean
  muted: boolean
  turnOn: () => Promise<void>
  turnOff: () => Promise<void>
  /** Open the line from this browser. Resolves false if the browser could not place it. */
  openLine: () => boolean
  hangup: () => void
  toggleMute: () => void
  onLineEnded: (fn: (() => void) | null) => void
};

const PREF = "arc-dialer-browser";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SdkClient = any;

// The Vobiz WebRTC SDK 1.0.6 (Apache-2.0), its own prebuilt browser file served
// from public/vendor/vobiz. Not an npm dependency: the package pulls webpack and
// a binary installer into the app's build.
const SDK_URL = "/vendor/vobiz/vobiz-webrtc-sdk-1.0.6.min.js";
let sdk: Promise<SdkClient> | null = null;
function loadSdk(): Promise<SdkClient> {
  sdk ||= new Promise((resolve, reject) => {
    const w = window as unknown as { Vobiz?: SdkClient };
    const got = () => (w.Vobiz?.default || w.Vobiz);
    if (got()) return resolve(got());
    const tag = document.createElement("script");
    tag.src = SDK_URL;
    tag.async = true;
    tag.onload = () => (got() ? resolve(got()) : reject(new Error("no Vobiz")));
    tag.onerror = () => { sdk = null; reject(new Error("load failed")); };
    document.head.appendChild(tag);
  });
  return sdk;
}

export function useBrowserPhone(): BrowserPhone {
  const [status, setStatus] = useState<BrowserPhoneStatus>("off");
  const [error, setError] = useState("");
  const [inCall, setInCall] = useState(false);
  const [muted, setMuted] = useState(false);
  const client = useRef<SdkClient>(null);
  const ended = useRef<(() => void) | null>(null);

  const signIn = useCallback(async (login: { username: string; password: string }) => {
    setStatus("starting");
    setError("");
    try {
      // Ask for the mic first, so the browser prompt comes with the tap and not mid-call.
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      s.getTracks().forEach((t) => t.stop());
    } catch {
      setStatus("error");
      setError("Allow the microphone for this site, then turn it on again.");
      return;
    }
    let Vobiz: SdkClient;
    try { Vobiz = await loadSdk(); } catch {
      setStatus("error"); setError("Could not load browser calling. Reload the page."); return;
    }
    const c: SdkClient = client.current || new Vobiz({ debug: "ERROR", permOnClick: false, enableTracking: false, enableNoiseReduction: false }).client;
    client.current = c;
    c.removeAllListeners?.();
    c.on("onLogin", () => { setStatus("ready"); setError(""); });
    c.on("onLoginFailed", (why: string) => { setStatus("error"); setError(`Vobiz sign-in failed${why ? `: ${why}` : ""}.`); });
    c.on("onLogout", () => setStatus((s) => (s === "off" ? s : "error")));
    c.on("onCallAnswered", () => setInCall(true));
    const done = () => { setInCall(false); setMuted(false); ended.current?.(); };
    c.on("onCallTerminated", done);
    c.on("onCallFailed", (why: string) => { setError(why ? `Browser call failed: ${why}` : "Browser call failed."); done(); });
    c.login(login.username, login.password);
  }, []);

  // On this browser before: sign in again on load.
  useEffect(() => {
    if (typeof window === "undefined" || localStorage.getItem(PREF) !== "1") return;
    (async () => {
      const r = await fetch("/api/team/dialer/webrtc", { cache: "no-store" }).catch(() => null);
      const j = r?.ok ? await r.json().catch(() => null) : null;
      if (j?.on) signIn(j);
      else localStorage.removeItem(PREF);
    })();
    return () => { try { client.current?.logout(); } catch { /* gone */ } };
  }, [signIn]);

  const turnOn = useCallback(async () => {
    setStatus("starting");
    const r = await fetch("/api/team/dialer/webrtc", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "on" }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok || !j.on) { setStatus("error"); setError(j.error || "Could not turn on browser calling."); return; }
    localStorage.setItem(PREF, "1");
    await signIn(j);
  }, [signIn]);

  const turnOff = useCallback(async () => {
    localStorage.removeItem(PREF);
    try { client.current?.logout(); } catch { /* gone */ }
    setStatus("off");
    setError("");
  }, []);

  const openLine = useCallback(() => {
    const c = client.current;
    if (!c || status !== "ready") return false;
    setError("");
    return Boolean(c.call("arcline", {}));
  }, [status]);

  const hangup = useCallback(() => { try { client.current?.hangup(); } catch { /* not on a call */ } }, []);
  const toggleMute = useCallback(() => {
    const c = client.current;
    if (!c) return;
    if (muted) c.unmute(); else c.mute();
    setMuted(!muted);
  }, [muted]);
  const onLineEnded = useCallback((fn: (() => void) | null) => { ended.current = fn; }, []);

  return { status, error, inCall, muted, turnOn, turnOff, openLine, hangup, toggleMute, onLineEnded };
}
