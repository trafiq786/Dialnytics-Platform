import { useEffect, useState } from "react";
import { useDialer } from "../lib/dialer";

export default function IncomingCall() {
  const d = useDialer();
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!d.incomingFrom) return;
    setSec(0);
    const t = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [d.incomingFrom]);

  if (!d.incomingFrom) return null;
  const initials = "IN";

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center p-5 bg-[rgba(5,9,16,.74)]">
      <div className="w-[min(360px,92vw)] card p-6 text-center bg-gradient-to-b from-panel2 to-panel">
        <div className="text-[11px] uppercase tracking-widest text-accent flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-current" /> Incoming call
          <span className="text-muted normal-case tracking-normal">Ringing {Math.floor(sec / 60)}:{(sec % 60).toString().padStart(2, "0")}</span>
        </div>
        <div className="w-[86px] h-[86px] rounded-full mx-auto my-4 bg-gradient-to-b from-[#2a3c63] to-[#1b2742] border border-line2 grid place-items-center text-2xl font-bold">
          {initials}
        </div>
        <h2 className="text-xl font-semibold m-0">Incoming</h2>
        <div className="text-muted text-sm mt-1">{d.incomingFrom}</div>
        <div className="flex justify-center gap-11 mt-6">
          <div className="flex flex-col items-center gap-2 text-[11.5px] text-muted">
            <button onClick={d.decline} className="w-16 h-16 rounded-full grid place-items-center bg-gradient-to-b from-[#e85d5d] to-[#cf4545] text-black text-2xl rotate-[135deg]">📞</button>
            Decline
          </div>
          <div className="flex flex-col items-center gap-2 text-[11.5px] text-muted">
            <button onClick={d.answer} className="w-16 h-16 rounded-full grid place-items-center bg-gradient-to-b from-[#2bb673] to-[#1f9a60] text-black text-2xl animate-bounce">📞</button>
            Accept
          </div>
        </div>
      </div>
    </div>
  );
}
