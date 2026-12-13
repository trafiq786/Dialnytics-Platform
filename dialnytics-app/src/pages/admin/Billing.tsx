import { useState } from "react";
import { PageHead, Table, Pill, Modal, useToast } from "../../components/ui";
import { useRows } from "../../lib/useRows";
import { supabase } from "../../lib/supabase";

export default function AdminBilling() {
  const { rows, reload } = useRows<any>("invoices", { order: "created_at" });
  const { toast, node } = useToast();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ customer_id: "", number: "", amount: 0, due_on: "" });
  const up = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  async function create() {
    const { error } = await supabase.from("invoices").insert({
      customer_id: f.customer_id || null, number: f.number, amount: Number(f.amount), due_on: f.due_on || null, status: "sent",
    });
    if (error) toast(error.message, false);
    else { toast("Invoice created"); setOpen(false); reload(); }
  }

  return (
    <>
      <PageHead title="Billing" sub={`${rows.length} invoices`}
        actions={<button className="btn btn-primary" onClick={() => setOpen(true)}>+ Create invoice</button>} />
      <div className="card p-4">
        <Table head={["Invoice", "Customer", "Amount", "Issued", "Due", "Status"]}>
          {rows.map((i) => (
            <tr key={i.id}>
              <td className="td font-semibold">{i.number || i.id.slice(0, 8)}</td>
              <td className="td text-muted">{i.customer_id?.slice(0, 8) || "—"}</td>
              <td className="td">${Number(i.amount || 0).toFixed(2)}</td>
              <td className="td text-muted">{i.issued_on || "—"}</td>
              <td className="td text-muted">{i.due_on || "—"}</td>
              <td className="td"><Pill tone={i.status === "paid" ? "g" : "y"}>{i.status}</Pill></td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-muted2" colSpan={6}>No invoices yet.</td></tr>}
        </Table>
      </div>
      {open && (
        <Modal title="Create invoice" onClose={() => setOpen(false)}>
          <label className="label">Customer ID</label><input className="input mb-3" value={f.customer_id} onChange={up("customer_id")} placeholder="paste customer id" />
          <label className="label">Invoice #</label><input className="input mb-3" value={f.number} onChange={up("number")} />
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Amount</label><input className="input" type="number" value={f.amount} onChange={up("amount")} /></div>
            <div><label className="label">Due date</label><input className="input" type="date" value={f.due_on} onChange={up("due_on")} /></div>
          </div>
          <button className="btn btn-primary w-full mt-4" onClick={create}>Create invoice</button>
        </Modal>
      )}
      {node}
    </>
  );
}
