import { ReactNode, useState } from "react";

export function Pill({ tone = "b", children }: { tone?: "g" | "y" | "r" | "b"; children: ReactNode }) {
  const map: Record<string, string> = {
    g: "text-good bg-[rgba(52,211,153,.10)]",
    y: "text-warn bg-[rgba(251,191,36,.10)]",
    r: "text-bad bg-[rgba(248,113,113,.10)]",
    b: "text-accent bg-[rgba(56,189,248,.14)]",
  };
  return <span className={`pill ${map[tone]}`}>{children}</span>;
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div className="card p-4">
      <div className="text-muted text-xs">{label}</div>
      <div className="text-2xl font-bold mt-2 tracking-tight">{value}</div>
      {sub && <div className="text-[11.5px] text-muted2 mt-1">{sub}</div>}
    </div>
  );
}

export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 mb-5">
      <div>
        <h1 className="text-lg font-semibold m-0">{title}</h1>
        {sub && <p className="text-muted text-[12.5px] mt-0.5">{sub}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4 bg-[rgba(5,9,16,.72)]" onClick={onClose}>
      <div className="w-full max-w-md card p-5" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold m-0">{title}</h2>
          <button className="text-muted hover:text-ink" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function useToast() {
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const toast = (text: string, ok = true) => {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3500);
  };
  const node = msg ? (
    <div
      className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-[80] px-4 py-2.5 rounded-xl text-sm border ${
        msg.ok ? "border-good text-good bg-[rgba(52,211,153,.12)]" : "border-bad text-bad bg-[rgba(248,113,113,.12)]"
      }`}
    >
      {msg.text}
    </div>
  ) : null;
  return { toast, node };
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[12.5px]">
        <thead>
          <tr>{head.map((h) => <th key={h} className="th">{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
