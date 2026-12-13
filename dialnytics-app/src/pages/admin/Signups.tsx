import { PageHead, Table, Pill, useToast } from "../../components/ui";
import { useRows } from "../../lib/useRows";
import { supabase } from "../../lib/supabase";

export default function Signups() {
  const { rows, reload } = useRows<any>("customers", {
    order: "created_at",
    filter: (q) => q.in("status", ["pending", "rejected"]),
  });
  const { toast, node } = useToast();

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("customers").update({
      status, reviewed_at: new Date().toISOString(),
    }).eq("id", id);
    if (error) toast(error.message, false);
    else { toast(status === "active" ? "Approved" : "Rejected"); reload(); }
  }

  return (
    <>
      <PageHead title="New Signups" sub="Self-registered accounts awaiting review" />
      <div className="card p-4">
        <Table head={["Business", "Contact", "Email", "Phone", "Signed up", "Status", ""]}>
          {rows.map((c) => (
            <tr key={c.id}>
              <td className="td font-semibold">{c.name || "—"}</td>
              <td className="td text-muted">{c.contact_name || "—"}</td>
              <td className="td text-muted">{c.email || "—"}</td>
              <td className="td text-muted">{c.phone || "—"}</td>
              <td className="td text-muted">{c.created_at ? new Date(c.created_at).toLocaleDateString() : "—"}</td>
              <td className="td"><Pill tone={c.status === "pending" ? "y" : "r"}>{c.status}</Pill></td>
              <td className="td">
                {c.status === "pending" && (
                  <div className="flex gap-2">
                    <button className="btn btn-primary !py-1.5 !px-3 text-xs" onClick={() => setStatus(c.id, "active")}>Approve</button>
                    <button className="btn btn-ghost !py-1.5 !px-3 text-xs" onClick={() => setStatus(c.id, "rejected")}>Reject</button>
                  </div>
                )}
              </td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-muted2" colSpan={7}>No new signups.</td></tr>}
        </Table>
      </div>
      {node}
    </>
  );
}
