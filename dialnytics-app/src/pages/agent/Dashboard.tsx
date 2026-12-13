import { PageHead, Stat, Table, Pill } from "../../components/ui";
import { useRows } from "../../lib/useRows";
import { useDialer } from "../../lib/dialer";

export default function AgentDashboard() {
  const { rows: calls } = useRows<any>("calls", { order: "started_at", limit: 50 });
  const { rows: leads } = useRows<any>("leads", { order: "created_at", limit: 10 });
  const d = useDialer();
  const today = calls.filter((c) => c.started_at && new Date(c.started_at).toDateString() === new Date().toDateString());

  return (
    <>
      <PageHead title="Dashboard" sub="Today's overview" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Stat label="Calls today" value={today.length} />
        <Stat label="Connected" value={today.filter((c) => c.status === "completed").length} />
        <Stat label="Talk time" value={`${Math.round(today.reduce((s, c) => s + (c.duration_sec || 0), 0) / 60)}m`} />
        <Stat label="Leads" value={leads.length} />
      </div>
      <div className="card p-4 mt-4">
        <div className="font-semibold text-sm mb-3">Lead queue</div>
        <Table head={["Name", "Phone", "Status", ""]}>
          {leads.map((l) => (
            <tr key={l.id}>
              <td className="td font-semibold">{l.name || "—"}</td>
              <td className="td text-muted">{l.phone}</td>
              <td className="td"><Pill tone="b">{l.status || "new"}</Pill></td>
              <td className="td"><button className="btn btn-primary !py-1.5 !px-3 text-xs" onClick={() => { d.setDockOpen(true); d.startCall(l.phone); }}>Call</button></td>
            </tr>
          ))}
          {leads.length === 0 && <tr><td className="td text-muted2" colSpan={4}>No leads yet. Dial a number from the dialer on the right.</td></tr>}
        </Table>
      </div>
    </>
  );
}
