import { PageHead, Table, Pill } from "../../components/ui";
import { useRows } from "../../lib/useRows";

export default function AdminCalls() {
  const { rows } = useRows<any>("calls", { order: "started_at", limit: 100 });
  return (
    <>
      <PageHead title="Calls (CDR)" sub={`${rows.length} recent`} />
      <div className="card p-4">
        <Table head={["When", "From", "To", "Dir", "Dur", "Disposition", "Status", "Recording"]}>
          {rows.map((c) => (
            <tr key={c.id}>
              <td className="td text-muted">{c.started_at ? new Date(c.started_at).toLocaleString() : "—"}</td>
              <td className="td">{c.from_e164 || "—"}</td>
              <td className="td">{c.to_e164 || "—"}</td>
              <td className="td text-muted">{c.direction}</td>
              <td className="td">{c.duration_sec ? `${c.duration_sec}s` : "—"}</td>
              <td className="td">{c.disposition || "—"}</td>
              <td className="td"><Pill tone={c.status === "completed" ? "g" : "y"}>{c.status}</Pill></td>
              <td className="td">{c.recording_ref ? <a className="text-accent">▶ ConnexCS</a> : <span className="text-muted2">—</span>}</td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-muted2" colSpan={8}>No calls yet.</td></tr>}
        </Table>
      </div>
      <div className="text-muted2 text-[12px] mt-3">Recordings &amp; AI insights are hosted on ConnexCS — streamed on play, not stored in Dialnytics.</div>
    </>
  );
}
