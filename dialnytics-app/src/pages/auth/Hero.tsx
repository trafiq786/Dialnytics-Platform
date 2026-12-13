import Logo from "../../components/Logo";

const BARS = [30, 52, 40, 70, 58, 86, 44, 64, 38, 76, 50, 90, 42, 60, 34, 72, 48, 82, 40, 56];

export default function Hero() {
  return (
    <section className="hidden lg:flex flex-col justify-center gap-0 px-14 border-r border-line">
      <div className="mb-8"><Logo size={34} /></div>
      <span className="self-start text-[11px] font-bold tracking-[.2em] uppercase text-accent border border-line2 rounded-full px-3 py-1.5 bg-[rgba(56,189,248,.06)]">
        Smart Cloud Dialer
      </span>
      <h1 className="text-[46px] leading-[1.05] font-extrabold mt-5 tracking-tight">
        Every call. Every lead.
        <br />
        <span className="bg-gradient-to-r from-[#5cc6ff] via-[#2f74ff] to-[#7b5cff] bg-clip-text text-transparent">One dialer.</span>
      </h1>
      <p className="text-muted text-[15px] mt-5 max-w-[430px] leading-relaxed">
        Call from your browser, follow up with your leads, and keep every recording in one place — for every reseller, customer and agent.
      </p>
      <div className="flex items-end gap-1 h-14 my-7">
        {BARS.map((h, i) => (
          <i key={i} style={{ height: `${h}%` }} className="w-[5px] rounded bg-gradient-to-b from-[#5cc6ff] to-[#2f74ff] opacity-90" />
        ))}
      </div>
      <div className="flex flex-wrap gap-2.5">
        {["Power Dialer", "CRM & follow-ups", "Call recording", "SMS", "Live reports"].map((c) => (
          <span key={c} className="card px-3 py-2 text-[12.5px] text-muted">{c}</span>
        ))}
      </div>
    </section>
  );
}
