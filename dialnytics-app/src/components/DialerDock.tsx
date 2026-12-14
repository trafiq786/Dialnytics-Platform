import { useState } from "react";
import { useDialer } from "../lib/dialer";

const KEYS: [string, string][] = [
  ["1", ""], ["2", "ABC"], ["3", "DEF"],
  ["4", "GHI"], ["5", "JKL"], ["6", "MNO"],
  ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"],
  ["*", ""], ["0", "+"], ["#", ""],
];

function fmt(s: number) {
  const m = Math.floor(s / 60), x = s % 60;
  return `${m}:${x < 10 ? "0" : ""}${x}`;
}

export default function DialerDock() {
  const d = useDialer();
  const [xfer, setXfer] = useState(false);
  const [xnum, setXnum] = useState("");
  const inCall = d.state === "in_call" || d.state === "connecting" || d.state === "ringing";
  const connected = d.state === "in_call"; // controls + DTMF only once the call is live

  const status =
    d.state === "unconfigured" ? "Calling not set up yet"
    : d.state === "registering" ? "Connecting…"
    : d.state === "connecting" ? "Dialing…"
    : d.state === "ringing" ? "Ringing…"
    : d.state === "in_call" ? `In call · ${fmt(d.elapsed)}`
    : d.state === "failed" ? "Call failed"
    : d.state === "registered" ? "Ready" : "";

  return (
    <aside className="w-[340px] shrink-0 border-l border-line bg-gradient-to-b from-panel2/60 to-bg h-screen sticky top-0 hidden lg:flex flex-col p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="font-semibold text-sm flex items-center gap-2">
          <span>📞</span> Dialer
        </div>
        <div className="text-[11px] text-good flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-current" /> {status || "Ready"}
        </div>
      </div>

      <div className="flex items-center gap-2 card px-3 py-2 text-xs text-muted mb-3">
        Caller ID <b className="ml-auto text-ink">{d.callerId || "— not set —"}</b>
      </div>

      <div className="card p-3.5 text-center mb-3">
        <div className="text-[22px] tracking-wide min-h-[28px] font-semibold">
          {d.number || <span className="text-muted2 text-[14px]">Enter a number</span>}
        </div>
        <div className="text-[11.5px] text-muted mt-1 h-4">{status}</div>
      </div>

      {d.state === "unconfigured" ? (
        <div className="card p-3 text-[12px] text-muted">{d.unconfiguredReason || "Ask your admin to set your SIP credentials."}</div>
      ) : (
        <div className="grid grid-cols-3 gap-3 justify-items-center">
          {KEYS.map(([k, l]) => (
            <button key={k}
              onClick={() => { if (connected) d.dtmf(k); else if (!inCall) d.press(k); }}
              className="w-[66px] h-[66px] rounded-full bg-gradient-to-b from-[#1a2740] to-[#141e33] border border-line2 flex flex-col items-center justify-center shadow-[0_3px_10px_-5px_rgba(0,0,0,.6)] active:scale-95 hover:border-accent transition">
              <div className="text-[23px] font-semibold leading-none">{k}</div>
              <div className="text-[8px] tracking-widest text-muted2 mt-0.5 h-2.5">{l}</div>
            </button>
          ))}
        </div>
      )}

      {inCall && (
        <div className="grid grid-cols-3 gap-2 mt-3">
          <Ctl on={d.muted} onClick={d.toggleMute} label="Mute" disabled={!connected} />
          <Ctl on={d.held} onClick={d.toggleHold} label="Hold" disabled={!connected} />
          <Ctl on={d.recording} onClick={d.toggleRecord} label="Record" disabled={!connected} />
          <Ctl on={xfer} onClick={() => setXfer(!xfer)} label="Transfer" disabled={!connected} />
          <Ctl onClick={() => { const t = prompt("Add call to number:"); if (t) d.addCall(t); }} label="Add call" disabled={!connected} />
        </div>
      )}

      {inCall && xfer && (
        <div className="card p-3 mt-2.5">
          <div className="text-[11px] uppercase tracking-wider text-muted2 mb-2">Transfer call</div>
          <input className="input mb-2" placeholder="+1 (555) 000-0000" value={xnum} onChange={(e) => setXnum(e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <button className="btn btn-ghost" onClick={() => { d.blindTransfer(xnum); setXfer(false); }}>Blind</button>
            <button className="btn btn-primary" onClick={() => { d.warmConsult(xnum); }}>Warm</button>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <button className="btn btn-ghost" onClick={() => d.cancelWarm()}>Cancel warm</button>
            <button className="btn btn-primary" onClick={() => { d.completeWarm(xnum); setXfer(false); }}>Complete</button>
          </div>
        </div>
      )}

      <div className="mt-3">
        {inCall ? (
          <button className="btn btn-danger w-full py-3" onClick={d.hangup}>End call</button>
        ) : (
          <button className="btn btn-primary w-full py-3" onClick={() => d.startCall()} disabled={d.state === "unconfigured"}>
            📞 Call
          </button>
        )}
      </div>
    </aside>
  );
}

function Ctl({ label, on, onClick, disabled }: { label: string; on?: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={`rounded-xl py-2.5 text-[9.5px] flex flex-col items-center gap-1 border transition ${
        disabled ? "opacity-40 cursor-not-allowed text-muted2 border-line"
        : on ? "text-accent border-accent bg-[rgba(56,189,248,.14)]" : "text-muted border-line hover:text-ink"
      }`}>
      <span className="text-base">●</span>{label}
    </button>
  );
}
