import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHead, Table, Pill, Modal, useToast } from "../../components/ui";
import { useRows } from "../../lib/useRows";
import { supabase } from "../../lib/supabase";
import { callFn } from "../../lib/api";

export default function Customers() {
  const { rows, reload } = useRows<any>("customers", { order: "created_at" });
  const nav = useNavigate();
  const { toast, node } = useToast();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", email: "", plan: "Growth", seat_limit: 10, status: "active", makeOwner: true, password: "" });
  const [busy, setBusy] = useState(false);
  const up = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  async function create() {
    setBusy(true);
    try {
      const { data, error } = await supabase.from("customers").insert({
        name: f.name, email: f.email, plan: f.plan, seat_limit: Number(f.seat_limit), status: f.status,
      }).select("id").maybeSingle();
      if (error) throw error;
      if (f.makeOwner && f.email && f.password) {
        await callFn("customer-owner", { customer_id: data?.id, email: f.email, password: f.password, name: f.name });
      }
      toast("Customer created");
      setOpen(false);
      setF({ name: "", email: "", plan: "Growth", seat_limit: 10, status: "active", makeOwner: true, password: "" });
      reload();
    } catch (e: any) {
      toast(e?.message || "Failed to create customer", false);
    }
    setBusy(false);
  }

  return (
    <>
      <PageHead title="Customers" sub={`${rows.length} total`}
        actions={<button className="btn btn-primary" onClick={() => setOpen(true)}>+ Add customer</button>} />
      <div className="card p-4">
        <Table head={["Business", "Email", "Plan", "Seats", "Status", "Payment", ""]}>
          {rows.map((c) => (
            <tr key={c.id} className="cursor-pointer hover:bg-panel2/40" onClick={() => nav(`/admin/customers/${c.id}`)}>
              <td className="td font-semibold">{c.name || "—"}</td>
              <td className="td text-muted">{c.email || "—"}</td>
              <td className="td">{c.plan || "—"}</td>
              <td className="td">{c.seat_limit ?? "—"}</td>
              <td className="td"><Pill tone={c.status === "active" ? "g" : c.status === "pending" ? "y" : "r"}>{c.status}</Pill></td>
              <td className="td text-muted">{c.payment_status || "—"}</td>
              <td className="td text-accent text-xs">View →</td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-muted2" colSpan={7}>No customers yet.</td></tr>}
        </Table>
      </div>

      {open && (
        <Modal title="Add customer" onClose={() => setOpen(false)}>
          <label className="label">Business name</label>
          <input className="input mb-3" value={f.name} onChange={up("name")} />
          <label className="label">Email</label>
          <input className="input mb-3" type="email" value={f.email} onChange={up("email")} />
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Plan</label><input className="input" value={f.plan} onChange={up("plan")} /></div>
            <div><label className="label">Seats</label><input className="input" type="number" value={f.seat_limit} onChange={up("seat_limit")} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm text-muted my-3">
            <input type="checkbox" checked={f.makeOwner} onChange={(e) => setF({ ...f, makeOwner: e.target.checked })} />
            Also create owner login
          </label>
          {f.makeOwner && (
            <>
              <label className="label">Owner temp password</label>
              <input className="input mb-3" value={f.password} onChange={up("password")} placeholder="min 8 chars" />
            </>
          )}
          <button className="btn btn-primary w-full" disabled={busy} onClick={create}>{busy ? "Creating…" : "Create customer"}</button>
        </Modal>
      )}
      {node}
    </>
  );
}
