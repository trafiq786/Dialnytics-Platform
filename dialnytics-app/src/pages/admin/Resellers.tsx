import { useState } from "react";
import { PageHead, Table, Pill, Modal, useToast } from "../../components/ui";
import { useRows } from "../../lib/useRows";
import { supabase } from "../../lib/supabase";

export default function Resellers() {
  const { rows, reload } = useRows<any>("resellers", { order: "created_at" });
  const { toast, node } = useToast();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", contact_name: "", email: "", commission_pct: 10 });
  const up = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  async function create() {
    const { error } = await supabase.from("resellers").insert({
      name: f.name, contact_name: f.contact_name, email: f.email, commission_pct: Number(f.commission_pct), status: "active",
    });
    if (error) toast(error.message, false);
    else { toast("Reseller added"); setOpen(false); reload(); }
  }

  return (
    <>
      <PageHead title="Resellers" sub={`${rows.length} total`}
        actions={<button className="btn btn-primary" onClick={() => setOpen(true)}>+ Add reseller</button>} />
      <div className="card p-4">
        <Table head={["Name", "Contact", "Email", "Commission", "Status"]}>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="td font-semibold">{r.name}</td>
              <td className="td text-muted">{r.contact_name || "—"}</td>
              <td className="td text-muted">{r.email || "—"}</td>
              <td className="td">{r.commission_pct ?? 0}%</td>
              <td className="td"><Pill tone={r.status === "active" ? "g" : "y"}>{r.status}</Pill></td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-muted2" colSpan={5}>No resellers yet.</td></tr>}
        </Table>
      </div>
      {open && (
        <Modal title="Add reseller" onClose={() => setOpen(false)}>
          <label className="label">Name</label><input className="input mb-3" value={f.name} onChange={up("name")} />
          <label className="label">Contact name</label><input className="input mb-3" value={f.contact_name} onChange={up("contact_name")} />
          <label className="label">Email</label><input className="input mb-3" value={f.email} onChange={up("email")} />
          <label className="label">Commission %</label><input className="input mb-4" type="number" value={f.commission_pct} onChange={up("commission_pct")} />
          <button className="btn btn-primary w-full" onClick={create}>Add reseller</button>
        </Modal>
      )}
      {node}
    </>
  );
}
