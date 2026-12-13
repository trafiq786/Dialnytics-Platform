import { useState } from "react";
import { PageHead, Table, Pill, Modal, useToast } from "../../components/ui";
import { useRows } from "../../lib/useRows";
import { supabase } from "../../lib/supabase";

export default function Carriers() {
  const { rows, reload } = useRows<any>("carriers", { order: "created_at" });
  const { toast, node } = useToast();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", prefix: "", rate_per_min: 0.01, channels: 30 });
  const up = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  async function create() {
    const { error } = await supabase.from("carriers").insert({
      name: f.name, prefix: f.prefix, rate_per_min: Number(f.rate_per_min), channels: Number(f.channels), status: "active",
    });
    if (error) toast(error.message, false);
    else { toast("Carrier added"); setOpen(false); reload(); }
  }

  return (
    <>
      <PageHead title="Carriers" sub={`${rows.length} total`}
        actions={<button className="btn btn-primary" onClick={() => setOpen(true)}>+ Add carrier</button>} />
      <div className="card p-4">
        <Table head={["Name", "Prefix", "Rate/min", "ASR", "ACD", "Channels", "Status"]}>
          {rows.map((c) => (
            <tr key={c.id}>
              <td className="td font-semibold">{c.name}</td>
              <td className="td text-muted">{c.prefix || "—"}</td>
              <td className="td">${Number(c.rate_per_min || 0).toFixed(4)}</td>
              <td className="td">{c.asr ?? 0}%</td>
              <td className="td">{c.acd ?? 0}</td>
              <td className="td">{c.channels_used ?? 0}/{c.channels ?? 0}</td>
              <td className="td"><Pill tone={c.status === "active" ? "g" : "r"}>{c.status}</Pill></td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-muted2" colSpan={7}>No carriers yet.</td></tr>}
        </Table>
      </div>
      {open && (
        <Modal title="Add carrier" onClose={() => setOpen(false)}>
          <label className="label">Name</label><input className="input mb-3" value={f.name} onChange={up("name")} />
          <label className="label">Prefix</label><input className="input mb-3" value={f.prefix} onChange={up("prefix")} />
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Rate / min</label><input className="input" type="number" step="0.0001" value={f.rate_per_min} onChange={up("rate_per_min")} /></div>
            <div><label className="label">Channels</label><input className="input" type="number" value={f.channels} onChange={up("channels")} /></div>
          </div>
          <button className="btn btn-primary w-full mt-4" onClick={create}>Add carrier</button>
        </Modal>
      )}
      {node}
    </>
  );
}
