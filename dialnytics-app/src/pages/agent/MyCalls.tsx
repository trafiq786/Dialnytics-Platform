import { PageHead, Table, Pill } from "../../components/ui";
import { useRows } from "../../lib/useRows";
import { useDialer } from "../../lib/dialer";

export default function AgentCalls() {
  const { rows } = useRows<any>("calls", { order: "started_at", limit: 100 });
  const d = useDialer();
  return (
    <>
      <PageHead title="My Calls" sub={`${rows.length} recent`} />
      <div className="card p-4">
        <Table head={["When", "To", "Dir", "Dur", "Disposition", "Status", ""]}>
          {rows.map((c) => (
            <tr key={c.id}>
              <td className="td text-muted">{c.started_at ? new Date(c.started_at).toLocaleString() : "—"}</td>
              <td className="td">{c.to_e164 || c.from_e164 || "—"}</td>
              <td className="td text-muted">{c.direction}</td>
              <td className="td">{c.duration_sec ? `${c.duration_sec}s` : "—"}</td>
              <td className="td">{c.disposition || "—"}</td>
              <td className="td"><Pill tone={c.status === "completed" ? "g" : "y"}>{c.status}</Pill></td>
              <td className="td"><button className="text-accent text-xs" onClick={() => { d.setDockOpen(true); d.startCall(c.to_e164 || c.from_e164 || ""); }}>Redial</button></td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-muted2" colSpan={7}>No calls yet.</td></tr>}
        </Table>
      </div>
    </>
  );
}
