import { PageHead, Stat, Table, Pill } from "../../components/ui";
import { useRows } from "../../lib/useRows";

export default function ResellerOverview() {
  const { rows } = useRows<any>("customers", { order: "created_at" });
  return (
    <>
      <PageHead title="Reseller Overview" sub="Your white-label customers" />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
        <Stat label="Customers" value={rows.length} />
        <Stat label="Active" value={rows.filter((r) => r.status === "active").length} />
        <Stat label="Pending" value={rows.filter((r) => r.status === "pending").length} />
      </div>
      <div className="card p-4 mt-4">
        <div className="font-semibold text-sm mb-3">Customers</div>
        <Table head={["Business", "Plan", "Seats", "Status"]}>
          {rows.map((c) => (
            <tr key={c.id}>
              <td className="td font-semibold">{c.name}</td>
              <td className="td">{c.plan || "—"}</td>
              <td className="td">{c.seat_limit ?? "—"}</td>
              <td className="td"><Pill tone={c.status === "active" ? "g" : "y"}>{c.status}</Pill></td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-muted2" colSpan={4}>No customers yet.</td></tr>}
        </Table>
      </div>
    </>
  );
}
