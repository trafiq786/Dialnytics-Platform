// Browser calling engine built on JsSIP, registering to ConnexCS over WSS.
// All config + credentials come from Netlify Functions at runtime (never baked in).
import JsSIP from "jssip";
import { getJson, callFn } from "./api";

export type CallState =
  | "idle"
  | "registering"
  | "registered"
  | "connecting"
  | "ringing"       // outbound ringing
  | "incoming"      // inbound offer
  | "in_call"
  | "ended"
  | "failed"
  | "unconfigured";

export interface SipEvents {
  onState?: (s: CallState, info?: any) => void;
  onIncoming?: (from: string) => void;
  onError?: (msg: string) => void;
}

interface TelephonyConfig {
  configured: boolean;
  sipWss?: string;
  sipDomain?: string;
}

class SipEngine {
  private ua: any = null;
  private session: any = null;
  private consult: any = null; // warm-transfer consult leg
  private cfg: TelephonyConfig | null = null;
  private domain = "";
  private audioEl: HTMLAudioElement | null = null;
  state: CallState = "idle";
  lastFrom = "";
  ev: SipEvents = {};

  private set(s: CallState, info?: any) {
    this.state = s;
    this.ev.onState?.(s, info);
  }

  private ensureAudio() {
    if (!this.audioEl) {
      this.audioEl = document.createElement("audio");
      this.audioEl.autoplay = true;
      this.audioEl.id = "dn-remote-audio";
      document.body.appendChild(this.audioEl);
    }
    return this.audioEl;
  }

  /** Load config + credentials and REGISTER. Returns true when registered. */
  async connect(events: SipEvents): Promise<boolean> {
    this.ev = events;
    try {
      this.cfg = await getJson<TelephonyConfig>("telephony-config");
    } catch {
      this.set("unconfigured");
      return false;
    }
    if (!this.cfg?.configured || !this.cfg.sipWss) {
      this.set("unconfigured");
      return false;
    }
    let creds: { sip_username?: string; sip_password?: string; error?: string };
    try {
      creds = await callFn("sip-credentials", {}, "POST");
    } catch (e: any) {
      this.set("unconfigured", { reason: e?.message });
      return false;
    }
    if (!creds?.sip_username || !creds?.sip_password) {
      this.set("unconfigured", { reason: "No SIP credentials set for this agent yet." });
      return false;
    }

    this.domain = this.cfg.sipDomain || new URL(this.cfg.sipWss.replace("wss", "https")).hostname;
    const socket = new JsSIP.WebSocketInterface(this.cfg.sipWss);
    this.ua = new JsSIP.UA({
      sockets: [socket],
      uri: `sip:${creds.sip_username}@${this.domain}`,
      password: creds.sip_password,
      register: true,
      session_timers: false,
    });

    this.set("registering");
    this.ua.on("registered", () => this.set("registered"));
    this.ua.on("unregistered", () => this.set("idle"));
    this.ua.on("registrationFailed", (e: any) => {
      this.set("failed", { reason: e?.cause });
      this.ev.onError?.("SIP registration failed: " + (e?.cause || "unknown"));
    });
    this.ua.on("newRTCSession", (e: any) => this.onSession(e));
    this.ua.start();
    return true;
  }

  private onSession(e: any) {
    const session = e.session;
    if (e.originator === "remote") {
      // inbound
      this.session = session;
      this.lastFrom = session.remote_identity?.uri?.user || "Unknown";
      this.bind(session);
      this.set("incoming", { from: this.lastFrom });
      this.ev.onIncoming?.(this.lastFrom);
    }
  }

  private bind(session: any) {
    session.on("progress", () => this.set("ringing"));
    session.on("accepted", () => this.set("in_call"));
    session.on("confirmed", () => this.set("in_call"));
    session.on("ended", () => { this.cleanup(); this.set("ended"); });
    session.on("failed", (e: any) => { this.cleanup(); this.set("failed", { reason: e?.cause }); });
    session.connection?.addEventListener?.("track", (ev: any) => {
      const [stream] = ev.streams;
      if (stream) this.ensureAudio().srcObject = stream;
    });
    // older adapters:
    session.on("peerconnection", (pc: any) => {
      pc.peerconnection?.addEventListener?.("track", (ev: any) => {
        const [stream] = ev.streams;
        if (stream) this.ensureAudio().srcObject = stream;
      });
    });
  }

  private cleanup() {
    this.session = null;
  }

  /**
   * Place an outbound call.
   * The From/CLI stays the registered SIP user (e.g. "loki1"). ConnexCS then
   * applies its own CLI rule (CLI: loki1 -> Rewrite CLI: your DID) — the DialSyx
   * approach. So we do NOT override From or send a P-Asserted-Identity number;
   * doing that made ConnexCS reject the call with "CLI Restriction in effect".
   * callerId is kept only for the local call record / UI, not for SIP headers.
   */
  call(target: string, _callerId?: string) {
    if (!this.ua) { this.ev.onError?.("Not registered yet."); return; }
    const to = `sip:${target.replace(/[^\d+*#]/g, "")}@${this.domain}`;
    const session = this.ua.call(to, {
      mediaConstraints: { audio: true, video: false },
    });
    this.session = session;
    this.bind(session);
    this.set("connecting");
  }

  answer() {
    this.session?.answer({ mediaConstraints: { audio: true, video: false } });
  }
  hangup() {
    try { this.session?.terminate(); } catch { /* ignore */ }
    try { this.consult?.terminate(); } catch { /* ignore */ }
  }
  mute(on: boolean) { on ? this.session?.mute({ audio: true }) : this.session?.unmute({ audio: true }); }
  hold(on: boolean) { on ? this.session?.hold() : this.session?.unhold(); }
  dtmf(key: string) { this.session?.sendDTMF(key); }

  /** Blind transfer: REFER the current call straight to the target. */
  blindTransfer(target: string) {
    if (!this.session) return;
    const to = `sip:${target.replace(/[^\d+*#]/g, "")}@${this.domain}`;
    this.session.refer(to);
  }

  /** Warm transfer: hold the caller and dial the target to consult first. */
  warmConsult(target: string) {
    if (!this.session || !this.ua) return;
    this.session.hold();
    const to = `sip:${target.replace(/[^\d+*#]/g, "")}@${this.domain}`;
    this.consult = this.ua.call(to, { mediaConstraints: { audio: true, video: false } });
    this.consult.on("confirmed", () => this.set("in_call", { consult: true }));
  }
  completeWarm(target: string) {
    if (!this.session) return;
    const to = `sip:${target.replace(/[^\d+*#]/g, "")}@${this.domain}`;
    try { this.consult?.terminate(); } catch { /* ignore */ }
    this.session.refer(to);
  }
  cancelWarm() {
    try { this.consult?.terminate(); } catch { /* ignore */ }
    this.consult = null;
    this.session?.unhold();
  }

  stop() {
    try { this.ua?.stop(); } catch { /* ignore */ }
    this.ua = null;
    this.session = null;
  }
}

export const sip = new SipEngine();
