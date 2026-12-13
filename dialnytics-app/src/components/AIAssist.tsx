import { useState } from "react";
import { useDialer } from "../lib/dialer";

const OUTCOMES = ["Interested", "Callback", "Not interested", "Voicemail", "Wrong number", "Do not call"];

export default function AIAssist() {
  const d = useDialer();
  const [dispo, setDispo] = useState("");
  const [notes, setNotes] = useState("");
  const active = d.state === "in_call";

  return (
    <section className={`card p-4 mt-4 ${active ? "border-accent/50 shadow-[0_0_0_1px_rgba(56,189,248,.22)]" : ""}`}>
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted mb-3">
        ✦ AI Assist <span className="text-[9px] text-accent border border-line2 rounded px-1.5 py-0.5">EN</span>
        <span className="ml-auto text-[10px] text-muted2">{active ? "Live" : d.feedbackOpen ? "Call ended" : "Ready"}</span>
      </div>

      {!active && !d.feedbackOpen && (
        <div className="text-muted2 text-[12px] text-center py-4">
          English AI suggestions appear here <b>live during the call</b>, with a feedback summary after it ends.
        </div>
      )}

      {active && d.live && (
        <>
          <div className="grid md:grid-cols-[1fr_200px] gap-3">
            <div className="rounded-xl p-4 bg-gradient-to-b from-[rgba(56,189,248,.14)] to-transparent border border-[rgba(56,189,248,.3)]">
              <div className="text-[10px] uppercase tracking-wider text-accent mb-1.5 flex items-center gap-1.5">● {d.live.cap}</div>
              <div className="text-[16px] leading-snug">{d.live.txt}</div>
            </div>
            <div className="rounded-xl p-3.5 bg-bg border border-line flex flex-col justify-center gap-2">
              <div className="text-[10px] uppercase tracking-wider text-muted2">Customer sentiment</div>
              <div className="h-2 rounded bg-panel2 border border-line overflow-hidden">
                <div className="h-full bg-gradient-to-r from-bad via-warn to-good transition-all" style={{ width: `${d.sentiment}%` }} />
              </div>
              <div className="text-[13px] font-semibold text-good">Positive</div>
            </div>
          </div>
          {d.cues.length > 0 && (
            <div className="mt-3">
              <div className="text-[10px] uppercase tracking-wider text-muted2 mb-2">Earlier cues</div>
              <div className="flex flex-wrap gap-2">
                {d.cues.map((c, i) => (
                  <div key={i} className="bg-bg border border-line border-l-2 border-l-accent rounded-lg px-2.5 py-1.5 text-[12px] text-muted">
                    <b className="text-ink">{c.cap}:</b> {c.txt}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {d.feedbackOpen && (
        <div>
          <div className="grid md:grid-cols-3 gap-3">
            <Fb tone="good" cap="What went well" txt="Clear intro and you confirmed the contact early." />
            <Fb tone="warn" cap="Improve" txt="Ask for the close a bit earlier next time." />
            <Fb tone="accent" cap="Next step" txt="Send pricing and book a callback." />
          </div>
          <div className="mt-4 border-t border-line pt-4">
            <div className="text-[10px] uppercase tracking-wider text-muted2 mb-2">Call outcome (disposition)</div>
            <div className="flex flex-wrap gap-2 mb-3">
              {OUTCOMES.map((o) => (
                <button key={o} onClick={() => setDispo(o)}
                  className={`rounded-full px-3.5 py-1.5 text-[12.5px] border ${dispo === o ? "bg-[rgba(56,189,248,.14)] border-accent text-ink" : "bg-bg border-line2 text-muted hover:text-ink"}`}>
                  {o}
                </button>
              ))}
            </div>
            <textarea className="input min-h-[60px] mb-3" placeholder="Call notes…" value={notes} onChange={(e) => setNotes(e.target.value)} />
            <button className="btn btn-primary" onClick={() => d.saveDisposition(dispo, notes)}>Save &amp; next lead</button>
          </div>
        </div>
      )}
    </section>
  );
}

function Fb({ tone, cap, txt }: { tone: "good" | "warn" | "accent"; cap: string; txt: string }) {
  const c = tone === "good" ? "text-good" : tone === "warn" ? "text-warn" : "text-accent";
  return (
    <div className="bg-bg border border-line rounded-xl p-3 text-[12.5px]">
      <div className={`text-[9.5px] uppercase tracking-wider mb-1 flex items-center gap-1.5 ${c}`}>● {cap}</div>
      {txt}
    </div>
  );
}
