import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { PageHead, Stat, Table, Pill, Modal, useToast } from "../../components/ui";
import { supabase, isConfigured } from "../../lib/supabase";
import { callFn } from "../../lib/api";

export default function CustomerDetail() {
  const { id } = useParams();
  const { toast, node } = useToast();
  const [cust, setCust] = useState<any | null>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [numbers, setNumbers] = useState<any[]>([]);
  const [calls, setCalls] = useState<any[]>([]);
  const [editOpen, setEditOpen] = useState(false);
  const [addAgentOpen, setAddAgentOpen] = useState(false);
  const [sipFor, setSipFor] = useState<any | null>(null);

  async function load() {
    if (!isConfigured || !id) return;
    const [c, a, n, cl] = await Promise.all([
      supabase.from("customers").select("*").eq("id", id).maybeSingle(),
      supabase.from("agents").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
      supabase.from("numbers").select("*").eq("customer_id", id),
      supabase.from("calls").select("*").eq("customer_id", id).order("started_at", { ascending: false }).limit(10),
    ]);
    setCust(c.data); setAgents(a.data || []); setNumbers(n.data || []); setCalls(cl.data || []);
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  async function assign(numberId: string, agentId: string) {
    try { await callFn("assign-number", { number_id: numberId, agent_id: agentId || null }); toast("Saved"); load(); }
    catch (e: any) { toast(e?.message || "Failed", false); }
  }

  if (!cust) return <PageHead title="Customer" sub="Loading…" />;

  return (
    <>
      <div className="text-muted text-sm mb-2"><Link to="/admin/customers" className="text-accent">← Customers</Link></div>
      <PageHead title={cust.name || "Customer"} sub={cust.email || ""}
        actions={<button className="btn btn-ghost" onClick={() => setEditOpen(true)}>Edit</button>} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Stat label="Status" value={<Pill tone={cust.status === "active" ? "g" : cust.status === "pending" ? "y" : "r"}>{cust.status}</Pill>} />
        <Stat label="Plan" value={cust.plan || "—"} sub={`${cust.seat_limit ?? 0} seats`} />
        <Stat label="Agents" value={agents.length} />
        <Stat label="Numbers" value={numbers.length} />
      </div>

      <div className="card p-4 mt-4">
        <div className="flex items-center justify-between mb-3">
          <div className="font-semibold text-sm">Agents</div>
          <button className="btn btn-primary !py-1.5 !px-3 text-xs" onClick={() => setAddAgentOpen(true)}>+ Add agent</button>
        </div>
        <Table head={["Name", "Email", "Caller ID", "SIP", "Status"]}>
          {agents.map((a) => (
            <tr key={a.id}>
              <td className="td font-semibold">{a.name || "—"}</td>
              <td className="td text-muted">{a.email || "—"}</td>
              <td className="td text-muted">{a.caller_id_e164 || "—"}</td>
              <td className="td"><button className="text-accent text-xs" onClick={() => setSipFor(a)}>{a.sip_username || "Set SIP"}</button></td>
              <td className="td"><Pill tone={a.is_active ? "g" : "r"}>{a.is_active ? "active" : "inactive"}</Pill></td>
            </tr>
          ))}
          {agents.length === 0 && <tr><td className="td text-muted2" colSpan={5}>No agents.</td></tr>}
        </Table>
      </div>

      <div className="card p-4 mt-4">
        <div className="font-semibold text-sm mb-3">Numbers</div>
        <Table head={["Number", "Type", "Assigned to", "Status"]}>
          {numbers.map((n) => (
            <tr key={n.id}>
              <td className="td font-semibold">{n.e164}</td>
              <td className="td text-muted">{n.type || "local"}</td>
              <td className="td">
                <select className="input !py-1.5 max-w-[200px]" value={n.agent_id || ""} onChange={(e) => assign(n.id, e.target.value)}>
                  <option value="">— Unassigned —</option>
                  {agents.map((a) => <option key={a.id} value={a.id}>{a.name || a.email}</option>)}
                </select>
              </td>
              <td className="td"><Pill tone={n.status === "active" ? "g" : "b"}>{n.status || "available"}</Pill></td>
            </tr>
          ))}
          {numbers.length === 0 && <tr><td className="td text-muted2" colSpan={4}>No numbers for this customer.</td></tr>}
        </Table>
      </div>

      <div className="card p-4 mt-4">
        <div className="font-semibold text-sm mb-3">Recent calls</div>
        <Table head={["When", "To", "Dir", "Dur", "Status"]}>
          {calls.map((c) => (
            <tr key={c.id}>
              <td className="td text-muted">{c.started_at ? new Date(c.started_at).toLocaleString() : "—"}</td>
              <td className="td">{c.to_e164 || "—"}</td>
              <td className="td text-muted">{c.direction}</td>
              <td className="td">{c.duration_sec ? `${c.duration_sec}s` : "—"}</td>
              <td className="td"><Pill tone={c.status === "completed" ? "g" : "y"}>{c.status}</Pill></td>
            </tr>
          ))}
          {calls.length === 0 && <tr><td className="td text-muted2" colSpan={5}>No calls yet.</td></tr>}
        </Table>
      </div>

      {editOpen && <EditCustomer cust={cust} onClose={() => setEditOpen(false)} onDone={() => { setEditOpen(false); load(); }} toast={toast} />}
      {addAgentOpen && <AddAgent customerId={cust.id} onClose={() => setAddAgentOpen(false)} onDone={() => { setAddAgentOpen(false); load(); }} toast={toast} />}
      {sipFor && <SetSip agent={sipFor} onClose={() => setSipFor(null)} onDone={() => { setSipFor(null); load(); }} toast={toast} />}
      {node}
    </>
  );
}

function EditCustomer({ cust, onClose, onDone, toast }: any) {
  const [f, setF] = useState({ name: cust.name || "", plan: cust.plan || "", seat_limit: cust.seat_limit || 0, status: cust.status || "active", payment_status: cust.payment_status || "no_plan" });
  const up = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  async function save() {
    const { error } = await supabase.from("customers").update({ ...f, seat_limit: Number(f.seat_limit) }).eq("id", cust.id);
    if (error) toast(error.message, false); else { toast("Saved"); onDone(); }
  }
  return (
    <Modal title="Edit customer" onClose={onClose}>
      <label className="label">Business name</label><input className="input mb-3" value={f.name} onChange={up("name")} />
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label">Plan</label><input className="input" value={f.plan} onChange={up("plan")} /></div>
        <div><label className="label">Seats</label><input className="input" type="number" value={f.seat_limit} onChange={up("seat_limit")} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3 mt-3">
        <div><label className="label">Status</label>
          <select className="input" value={f.status} onChange={up("status")}>
            <option value="active">active</option><option value="pending">pending</option>
            <option value="suspended">suspended</option><option value="rejected">rejected</option>
          </select></div>
        <div><label className="label">Payment</label>
          <select className="input" value={f.payment_status} onChange={up("payment_status")}>
            <option value="no_plan">no_plan</option><option value="paid">paid</option><option value="due">due</option>
          </select></div>
      </div>
      <button className="btn btn-primary w-full mt-4" onClick={save}>Save changes</button>
    </Modal>
  );
}

function AddAgent({ customerId, onClose, onDone, toast }: any) {
  const [f, setF] = useState({ name: "", email: "", password: "", feat_recording: true, feat_ai: false });
  const [busy, setBusy] = useState(false);
  const up = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  async function create() {
    setBusy(true);
    try { await callFn("agents", { action: "create", customer_id: customerId, ...f }); toast("Agent added"); onDone(); }
    catch (e: any) { toast(e?.message || "Failed", false); }
    setBusy(false);
  }
  return (
    <Modal title="Add agent" onClose={onClose}>
      <label className="label">Name</label><input className="input mb-3" value={f.name} onChange={up("name")} />
      <label className="label">Email (login)</label><input className="input mb-3" type="email" value={f.email} onChange={up("email")} />
      <label className="label">Temp password</label><input className="input mb-4" value={f.password} onChange={up("password")} placeholder="min 8 chars" />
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
    try { await callFn("sip-credentials", { action: "set", agent_id: agent.id, sip_username: u, sip_password: p, caller_id_e164: cid }); toast("SIP saved"); onDone(); }
    catch (e: any) { toast(e?.message || "Could not save SIP", false); }
    setBusy(false);
  }
  return (
    <Modal title="SIP credentials" onClose={onClose}>
      <label className="label">SIP username</label><input className="input mb-3" value={u} onChange={(e) => setU(e.target.value)} />
      <label className="label">SIP password</label><input className="input mb-3" type="password" value={p} onChange={(e) => setP(e.target.value)} placeholder="••••••••" />
      <label className="label">Caller ID (E.164)</label><input className="input mb-4" value={cid} onChange={(e) => setCid(e.target.value)} placeholder="+13055551234" />
      <button className="btn btn-primary w-full" disabled={busy} onClick={save}>{busy ? "Saving…" : "Save credentials"}</button>
    </Modal>
  );
}
