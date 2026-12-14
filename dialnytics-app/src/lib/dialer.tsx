import { createContext, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { sip, CallState } from "./sip";
import { supabase, isConfigured } from "./supabase";
import { useAuth } from "./auth";

type Dispo = string;

interface DialerCtx {
  ready: boolean;
  unconfiguredReason: string | null;
  state: CallState;
  number: string;
  setNumber: (n: string) => void;
  callerId: string;
  dockOpen: boolean;
  setDockOpen: (b: boolean) => void;
  incomingFrom: string | null;
  // actions
  press: (k: string) => void;
  dtmf: (k: string) => void;
  backspace: () => void;
  startCall: (to?: string) => void;
  hangup: () => void;
  answer: () => void;
  decline: () => void;
  toggleMute: () => void;
  toggleHold: () => void;
  toggleRecord: () => void;
  muted: boolean;
  held: boolean;
  recording: boolean;
  blindTransfer: (t: string) => void;
  warmConsult: (t: string) => void;
  completeWarm: (t: string) => void;
  cancelWarm: () => void;
  addCall: (t: string) => void;
  // ai assist
  live: { cap: string; txt: string } | null;
  cues: { cap: string; txt: string }[];
  sentiment: number;
  feedbackOpen: boolean;
  saveDisposition: (d: Dispo, notes: string) => Promise<void>;
  elapsed: number;
}

const Ctx = createContext<DialerCtx>(null as any);
export const useDialer = () => useContext(Ctx);

const SUGS = [
  ["Opening", "Confirm you're speaking with the right person before pitching."],
  ["Discovery", "Ask what they use today — listen for the pain point."],
  ["Objection: price", "Acknowledge it, then anchor on the annual plan (20% off)."],
  ["Buying signal", "They said 'send details' — ask to book a follow-up now."],
  ["Close", "Confirm the callback time and repeat it back to them."],
];

export function DialerProvider({ children }: { children: ReactNode }) {
  const { profile, session } = useAuth();
  const [ready, setReady] = useState(false);
  const [unconfiguredReason, setReason] = useState<string | null>(null);
  const [state, setState] = useState<CallState>("idle");
  const [number, setNumber] = useState("");
  const [callerId, setCallerId] = useState("");
  const [agentId, setAgentId] = useState<string | null>(null);
  const [dockOpen, setDockOpen] = useState(false);
  const [incomingFrom, setIncoming] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [held, setHeld] = useState(false);
  const [recording, setRecording] = useState(false);
  const [live, setLive] = useState<{ cap: string; txt: string } | null>(null);
  const [cues, setCues] = useState<{ cap: string; txt: string }[]>([]);
  const [sentiment, setSentiment] = useState(55);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const callRowId = useRef<string | null>(null);
  const sugTimer = useRef<any>(null);
  const sugIdx = useRef(0);
  const tick = useRef<any>(null);
  const startedAt = useRef<number>(0);

  // Load the agent seat for the signed-in user (for caller id + call records)
  useEffect(() => {
    (async () => {
      if (!isConfigured || !profile) return;
      const { data } = await supabase.from("agents").select("id,caller_id_e164").eq("profile_id", profile.id).maybeSingle();
      if (data) { setAgentId(data.id); setCallerId(data.caller_id_e164 || ""); }
    })();
  }, [profile]);

  // Connect SIP once we have a session
  useEffect(() => {
    if (!isConfigured || !session) return;
    let active = true;
    sip.connect({
      onState: (s) => {
        if (!active) return;
        setState(s);
        if (s === "in_call") startTimers();
        if (s === "ended" || s === "failed") endTimers(s);
        if (s === "incoming") setDockOpen(true);
      },
      onIncoming: (from) => setIncoming(from),
      onError: () => {},
    }).then((ok) => {
      if (!active) return;
      setReady(ok);
      if (!ok) setReason("Calling isn't set up for your account yet (no SIP credentials).");
    });
    return () => { active = false; sip.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  function startTimers() {
    startedAt.current = Date.now();
    setElapsed(0);
    clearInterval(tick.current);
    tick.current = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt.current) / 1000)), 1000);
    // AI assist (simulated until ConnexCS live insights are wired)
    sugIdx.current = 0;
    setCues([]);
    setLive({ cap: "Listening…", txt: "Listening to the conversation…" });
    clearInterval(sugTimer.current);
    pushSug();
    sugTimer.current = setInterval(pushSug, 4500);
  }
  function pushSug() {
    if (sugIdx.current >= SUGS.length) return;
    const [cap, txt] = SUGS[sugIdx.current++];
    setLive((prev) => {
      if (prev && !prev.cap.startsWith("Listening")) setCues((c) => [{ cap: prev.cap, txt: prev.txt }, ...c]);
      return { cap, txt };
    });
    setSentiment((s) => Math.min(92, s + 8));
  }
  function endTimers(s: CallState) {
    clearInterval(tick.current);
    clearInterval(sugTimer.current);
    if (s === "ended") setFeedbackOpen(true);
    finalizeCall(s);
    setMuted(false); setHeld(false); setRecording(false);
  }

  async function createCallRow(to: string) {
    if (!isConfigured || !agentId) return;
    const { data } = await supabase.from("calls").insert({
      agent_id: agentId, customer_id: profile?.customer_id ?? null,
      direction: "outbound", from_e164: callerId || null, to_e164: to,
      status: "in_progress", started_at: new Date().toISOString(),
    }).select("id").maybeSingle();
    callRowId.current = data?.id || null;
  }
  async function finalizeCall(s: CallState) {
    if (!isConfigured || !callRowId.current) return;
    // Talk time only counts from when the call actually connected (in_call).
    // A call that failed/ended before connecting has startedAt.current === 0 → duration 0.
    const dur = s === "ended" && startedAt.current ? Math.max(0, Math.floor((Date.now() - startedAt.current) / 1000)) : 0;
    await supabase.from("calls").update({
      status: s === "ended" ? "completed" : "failed",
      ended_at: new Date().toISOString(),
      duration_sec: dur,
    }).eq("id", callRowId.current);
    startedAt.current = 0; // reset so the next call can't reuse a stale start time
  }

  const api: DialerCtx = {
    ready, unconfiguredReason, state, number, setNumber, callerId, dockOpen, setDockOpen, incomingFrom,
    muted, held, recording, live, cues, sentiment, feedbackOpen, elapsed,
    press: (k) => setNumber((n) => n + k),
    dtmf: (k) => { if (sip.state === "in_call") sip.dtmf(k); },
    backspace: () => setNumber((n) => n.slice(0, -1)),
    startCall: (to) => {
      const target = (to || number).trim();
      if (!target) return;
      setNumber(target);
      createCallRow(target);
      sip.call(target, callerId || undefined);
    },
    hangup: () => sip.hangup(),
    answer: () => { sip.answer(); setIncoming(null); },
    decline: () => { sip.hangup(); setIncoming(null); setState("idle"); },
    toggleMute: () => { const v = !muted; setMuted(v); sip.mute(v); },
    toggleHold: () => { const v = !held; setHeld(v); sip.hold(v); },
    toggleRecord: () => { const v = !recording; setRecording(v); recordToggle(v); },
    blindTransfer: (t) => sip.blindTransfer(t),
    warmConsult: (t) => sip.warmConsult(t),
    completeWarm: (t) => sip.completeWarm(t),
    cancelWarm: () => sip.cancelWarm(),
    addCall: (t) => sip.warmConsult(t),
    saveDisposition: async (d, notes) => {
      if (isConfigured && callRowId.current) {
        await supabase.from("calls").update({ disposition: d, notes, disposed_at: new Date().toISOString() }).eq("id", callRowId.current);
      }
      setFeedbackOpen(false);
      setNumber("");
      callRowId.current = null;
    },
  };

  async function recordToggle(on: boolean) {
    try {
      const { callFn } = await import("./api");
      await callFn("call-recording", { call_id: callRowId.current, on });
    } catch { /* keep UI state even if ConnexCS unreachable */ }
  }

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
