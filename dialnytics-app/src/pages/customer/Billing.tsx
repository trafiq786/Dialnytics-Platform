import { PageHead, Stat, Table, Pill, useToast } from "../../components/ui";
import { useRows } from "../../lib/useRows";
import { callFn } from "../../lib/api";

export default function CustomerBilling() {
  const { rows } = useRows<any>("invoices", { order: "created_at" });
  const { toast, node } = useToast();

  async function pay(invoiceId: string) {
    try {
      const r = await callFn("stripe-create-checkout", { invoice_id: invoiceId });
      if (r.url) window.location.href = r.url;
      else toast(r.message || "Billing not configured yet.", false);
    } catch (e: any) { toast(e?.message || "Could not start checkout", false); }
  }

  return (
    <>
      <PageHead title="Billing" sub="Plan, invoices & payments" />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
        <Stat label="Open invoices" value={rows.filter((i) => i.status !== "paid").length} />
        <Stat label="Paid" value={rows.filter((i) => i.status === "paid").length} />
        <Stat label="Total billed" value={`$${rows.reduce((s, i) => s + Number(i.amount || 0), 0).toFixed(2)}`} />
      </div>
      <div className="card p-4 mt-4">
        <Table head={["Invoice", "Amount", "Due", "Status", ""]}>
          {rows.map((i) => (
            <tr key={i.id}>
              <td className="td font-semibold">{i.number || i.id.slice(0, 8)}</td>
              <td className="td">${Number(i.amount || 0).toFixed(2)}</td>
              <td className="td text-muted">{i.due_on || "—"}</td>
              <td className="td"><Pill tone={i.status === "paid" ? "g" : "y"}>{i.status}</Pill></td>
              <td className="td">{i.status !== "paid" && <button className="btn btn-primary !py-1.5 !px-3 text-xs" onClick={() => pay(i.id)}>Pay now</button>}</td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-muted2" colSpan={5}>No invoices yet.</td></tr>}
        </Table>
      </div>
      {node}
    </>
  );
}
