import { PageHead, Table, Pill } from "../../components/ui";
import { useRows } from "../../lib/useRows";

export default function Recordings() {
  const { rows } = useRows<any>("calls", {
    order: "started_at", limit: 100, filter: (q) => q.not("recording_ref", "is", null),
  });
  return (
    <>
      <PageHead title="Recordings" sub="Hosted on ConnexCS" />
      <div className="card p-4">
        <Table head={["Call", "To", "When", "Length", "Insights"]}>
          {rows.map((c) => (
            <tr key={c.id}>
              <td className="td font-semibold">{c.from_e164 || "—"}</td>
              <td className="td">{c.to_e164 || "—"}</td>
              <td className="td text-muted">{c.started_at ? new Date(c.started_at).toLocaleString() : "—"}</td>
              <td className="td">{c.duration_sec ? `${c.duration_sec}s` : "—"}</td>
              <td className="td"><a className="text-accent">▶ Play · Insights</a></td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-muted2" colSpan={5}>No recordings yet.</td></tr>}
        </Table>
      </div>
      <div className="text-muted2 text-[12px] mt-3">Audio, transcripts &amp; AI insights stay on ConnexCS. Dialnytics only links to them.</div>
    </>
  );
}
