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
    : d.state === "registered" ? "Ready" : "Ready";

  const live = d.state === "in_call" || d.state === "registered";

  return (
    <aside className="w-[340px] shrink-0 border-l border-line bg-gradient-to-b from-panel2/60 to-bg h-screen sticky top-0 hidden lg:flex flex-col p-4 overflow-y-auto">
      {/* header */}
      <div className="flex items-center justify-between mb-3">
        <div className="font-semibold text-sm flex items-center gap-2"><span>📞</span> Dialer</div>
        <div className={`text-[11px] flex items-center gap-1.5 ${live ? "text-good" : d.state === "failed" ? "text-bad" : "text-muted"}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current" /> {status}
        </div>
      </div>

      {/* caller id */}
      <div className="flex items-center gap-2 card px-3 py-2 text-xs text-muted mb-3">
        Caller ID <b className="ml-auto text-ink">{d.callerId || "— not set —"}</b>
      </div>

      {/* number display (editable) with backspace + clear */}
      <div className="card p-3.5 mb-3 relative">
        <input
          value={d.number}
          onChange={(e) => d.setNumber(e.target.value.replace(/[^\d+*#]/g, ""))}
          placeholder="Enter a number"
          inputMode="tel"
          disabled={inCall}
          onKeyDown={(e) => { if (e.key === "Enter" && !inCall && d.number) d.startCall(); }}
          className="w-full bg-transparent text-center text-[24px] font-semibold tracking-wide outline-none placeholder:text-muted2 placeholder:text-[14px] placeholder:font-normal disabled:opacity-80"
        />
        {!inCall && d.number && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            <button onClick={d.backspace} title="Delete last digit"
              className="w-9 h-9 rounded-full grid place-items-center text-muted hover:text-ink hover:bg-panel2 border border-line transition text-[15px]">⌫</button>
          </div>
        )}
        {!inCall && d.number.length > 1 && (
          <button onClick={() => d.setNumber("")} title="Clear"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] uppercase tracking-wider text-muted2 hover:text-bad transition">Clear</button>
        )}
        <div className="text-[11.5px] text-muted mt-1.5 text-center h-4">{status}</div>
      </div>

      {/* keypad OR unconfigured notice */}
      {d.state === "unconfigured" ? (
        <div className="card p-3 text-[12px] text-muted">{d.unconfiguredReason || "Ask your admin to set your SIP credentials."}</div>
      ) : (
        <div className="grid grid-cols-3 gap-3 justify-items-center">
          {KEYS.map(([k, l]) => (
            <button key={k}
              onClick={() => { if (connected) d.dtmf(k); else if (!inCall) d.press(k === "0" && l === "+" && !d.number ? "+" : k); }}
              className="w-[66px] h-[66px] rounded-full bg-gradient-to-b from-[#1a2740] to-[#141e33] border border-line2 flex flex-col items-center justify-center shadow-[0_3px_10px_-5px_rgba(0,0,0,.6)] active:scale-95 hover:border-accent transition">
              <div className="text-[23px] font-semibold leading-none">{k}</div>
              <div className="text-[8px] tracking-widest text-muted2 mt-0.5 h-2.5">{l}</div>
            </button>
          ))}
        </div>
      )}

      {/* in-call controls */}
      {inCall && (
        <div className="grid grid-cols-3 gap-2 mt-3">
          <Ctl on={d.muted} onClick={d.toggleMute} label="Mute" icon="🔇" disabled={!connected} />
          <Ctl on={d.held} onClick={d.toggleHold} label="Hold" icon="⏸" disabled={!connected} />
          <Ctl on={d.recording} onClick={d.toggleRecord} label="Record" icon="⏺" disabled={!connected} />
          <Ctl on={xfer} onClick={() => setXfer(!xfer)} label="Transfer" icon="↪" disabled={!connected} />
          <Ctl onClick={() => { const t = prompt("Add call to number:"); if (t) d.addCall(t); }} label="Add call" icon="＋" disabled={!connected} />
        </div>
      )}

      {/* transfer panel */}
      {inCall && xfer && (
        <div className="card p-3 mt-2.5">
          <div className="text-[11px] uppercase tracking-wider text-muted2 mb-2">Transfer call</div>
          <input className="input mb-2" placeholder="+1 (555) 000-0000" value={xnum} onChange={(e) => setXnum(e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <button className="btn btn-ghost" onClick={() => { d.blindTransfer(xnum); setXfer(false); }}>Blind</button>
            <button className="btn btn-primary" onClick={() => d.warmConsult(xnum)}>Warm</button>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <button className="btn btn-ghost" onClick={() => d.cancelWarm()}>Cancel warm</button>
            <button className="btn btn-primary" onClick={() => { d.completeWarm(xnum); setXfer(false); }}>Complete</button>
          </div>
        </div>
      )}

      {/* call / end */}
      <div className="mt-auto pt-3">
        {inCall ? (
          <button className="btn btn-danger w-full py-3.5 text-[15px] flex items-center justify-center gap-2" onClick={d.hangup}>
            <span className="rotate-[135deg]">📞</span> End call
          </button>
        ) : (
          <button className="btn btn-primary w-full py-3.5 text-[15px] flex items-center justify-center gap-2 disabled:opacity-50"
            onClick={() => d.startCall()} disabled={d.state === "unconfigured" || !d.number}>
            📞 Call
          </button>
        )}
      </div>
    </aside>
  );
}

function Ctl({ label, on, onClick, disabled, icon }: { label: string; on?: boolean; onClick: () => void; disabled?: boolean; icon?: string }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={`rounded-xl py-2.5 text-[9.5px] flex flex-col items-center gap-1 border transition ${
        disabled ? "opacity-40 cursor-not-allowed text-muted2 border-line"
        : on ? "text-accent border-accent bg-[rgba(56,189,248,.14)]" : "text-muted border-line hover:text-ink hover:border-line2"
      }`}>
      <span className="text-base leading-none">{icon || "●"}</span>{label}
    </button>
  );
}
