import { useState } from "react";
import { PageHead, Table, Pill, Modal, useToast } from "../../components/ui";
import { useRows } from "../../lib/useRows";
import { callFn } from "../../lib/api";

export default function Agents() {
  const { rows, reload } = useRows<any>("agents", { order: "created_at" });
  const { toast, node } = useToast();
  const [addOpen, setAddOpen] = useState(false);
  const [sipFor, setSipFor] = useState<any | null>(null);

  return (
    <>
      <PageHead title="Agents" sub={`${rows.length} seats`}
        actions={<button className="btn btn-primary" onClick={() => setAddOpen(true)}>+ Add agent</button>} />
      <div className="card p-4">
        <Table head={["Agent", "Email", "Caller ID", "SIP", "Features", "Status"]}>
          {rows.map((a) => (
            <tr key={a.id}>
              <td className="td font-semibold">{a.name || "—"}</td>
              <td className="td text-muted">{a.email || "—"}</td>
              <td className="td text-muted">{a.caller_id_e164 || "—"}</td>
              <td className="td">
                <button className="text-accent text-xs" onClick={() => setSipFor(a)}>{a.sip_username ? a.sip_username : "Set SIP"}</button>
              </td>
              <td className="td">
                {a.feat_recording && <Pill tone="b">Rec</Pill>} {a.feat_ai && <Pill tone="b">AI</Pill>}
              </td>
              <td className="td"><Pill tone={a.is_active ? "g" : "r"}>{a.is_active ? "active" : "inactive"}</Pill></td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-muted2" colSpan={6}>No agents yet.</td></tr>}
        </Table>
      </div>
      {addOpen && <AddAgent onClose={() => setAddOpen(false)} onDone={() => { setAddOpen(false); reload(); }} toast={toast} />}
      {sipFor && <SetSip agent={sipFor} onClose={() => setSipFor(null)} onDone={() => { setSipFor(null); reload(); }} toast={toast} />}
      {node}
    </>
  );
}

function AddAgent({ onClose, onDone, toast }: any) {
  const [f, setF] = useState({ name: "", email: "", password: "", feat_recording: true, feat_ai: false });
  const [busy, setBusy] = useState(false);
  const up = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  async function create() {
    setBusy(true);
    try {
      await callFn("agents", { action: "create", ...f });
      toast("Agent added"); onDone();
    } catch (e: any) { toast(e?.message || "Failed to add agent", false); }
    setBusy(false);
  }
  return (
    <Modal title="Add agent" onClose={onClose}>
      <label className="label">Name</label><input className="input mb-3" value={f.name} onChange={up("name")} />
      <label className="label">Email (login)</label><input className="input mb-3" type="email" value={f.email} onChange={up("email")} />
      <label className="label">Temp password</label><input className="input mb-3" value={f.password} onChange={up("password")} placeholder="min 8 chars" />
      <div className="flex gap-4 text-sm text-muted mb-4">
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.feat_recording} onChange={(e) => setF({ ...f, feat_recording: e.target.checked })} /> Recording</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.feat_ai} onChange={(e) => setF({ ...f, feat_ai: e.target.checked })} /> AI assist</label>
      </div>
      <button className="btn btn-primary w-full" disabled={busy} onClick={create}>{busy ? "Adding…" : "Add agent"}</button>
    </Modal>
  );
}

function SetSip({ agent, onClose, onDone, toast }: any) {
  const [u, setU] = useState(agent.sip_username || "");
  const [p, setP] = useState("");
  const [cid, setCid] = useState(agent.caller_id_e164 || "");
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    try {
      await callFn("sip-credentials", { action: "set", agent_id: agent.id, sip_username: u, sip_password: p, caller_id_e164: cid });
      toast("SIP credentials saved"); onDone();
    } catch (e: any) { toast(e?.message || "Could not save SIP credentials", false); }
    setBusy(false);
  }
  return (
    <Modal title="SIP credentials" onClose={onClose}>
      <div className="text-muted text-xs mb-3">{agent.name || agent.email} · registers to ConnexCS over WSS</div>
      <label className="label">SIP username</label><input className="input mb-3" value={u} onChange={(e) => setU(e.target.value)} />
      <label className="label">SIP password</label><input className="input mb-3" type="password" value={p} onChange={(e) => setP(e.target.value)} placeholder="••••••••" />
      <label className="label">Outbound caller ID (E.164)</label><input className="input mb-3" value={cid} onChange={(e) => setCid(e.target.value)} placeholder="+13055551234" />
      <div className="text-muted2 text-[11.5px] mb-3">Use the same username/password as the agent's SIP user in ConnexCS. The password is stored server-side only and never shown again.</div>
      <button className="btn btn-primary w-full" disabled={busy} onClick={save}>{busy ? "Saving…" : "Save credentials"}</button>
    </Modal>
  );
}
