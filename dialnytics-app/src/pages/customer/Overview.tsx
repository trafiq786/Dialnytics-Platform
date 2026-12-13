import { PageHead, Stat, Table, Pill } from "../../components/ui";
import { useRows } from "../../lib/useRows";

export default function CustomerOverview() {
  const { rows: agents } = useRows<any>("agents", { order: "created_at" });
  const { rows: numbers } = useRows<any>("numbers", { order: "created_at" });
  return (
    <>
      <PageHead title="Overview" sub="Your account at a glance" />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
        <Stat label="Agents" value={agents.length} />
        <Stat label="Numbers" value={numbers.length} />
        <Stat label="Online" value={agents.filter((a) => a.presence && a.presence !== "offline").length} />
      </div>
      <div className="card p-4 mt-4">
        <div className="font-semibold text-sm mb-3">Agents</div>
        <Table head={["Agent", "Caller ID", "Status"]}>
          {agents.map((a) => (
            <tr key={a.id}>
              <td className="td font-semibold">{a.name || a.email}</td>
              <td className="td text-muted">{a.caller_id_e164 || "—"}</td>
              <td className="td"><Pill tone={a.is_active ? "g" : "r"}>{a.is_active ? "active" : "inactive"}</Pill></td>
            </tr>
          ))}
          {agents.length === 0 && <tr><td className="td text-muted2" colSpan={3}>No agents yet.</td></tr>}
        </Table>
      </div>
    </>
  );
}
