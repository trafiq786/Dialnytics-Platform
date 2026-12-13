import { useEffect, useState } from "react";
import { PageHead, Table, Pill, Modal, useToast } from "./ui";
import { useRows } from "../lib/useRows";
import { supabase, isConfigured } from "../lib/supabase";
import { callFn } from "../lib/api";

export default function NumbersView({ allowProvision = false }: { allowProvision?: boolean }) {
  const { rows, reload } = useRows<any>("numbers", { order: "created_at" });
  const [agents, setAgents] = useState<any[]>([]);
  const { toast, node } = useToast();
  const [buyOpen, setBuyOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    (async () => {
      if (!isConfigured) return;
      const { data } = await supabase.from("agents").select("id,name,email");
      setAgents(data || []);
    })();
  }, []);

  async function assign(numberId: string, agentId: string) {
    try {
      await callFn("assign-number", { number_id: numberId, agent_id: agentId || null });
      toast(agentId ? "Number assigned" : "Number unassigned");
      reload();
    } catch (e: any) {
      toast(e?.message || "Assign failed", false);
    }
  }

  return (
    <>
      <PageHead title="Phone Numbers" sub={`${rows.length} numbers`}
        actions={
          allowProvision ? (
            <div className="flex gap-2">
              <button className="btn btn-ghost" onClick={() => setAddOpen(true)}>Add existing</button>
              <button className="btn btn-primary" onClick={() => setBuyOpen(true)}>Buy number</button>
            </div>
          ) : null
        } />
      <div className="card p-4">
        <Table head={["Number", "Type", "Country", "Assigned to", "Status"]}>
          {rows.map((n) => (
            <tr key={n.id}>
              <td className="td font-semibold">{n.e164}</td>
              <td className="td text-muted">{n.type || "local"}</td>
              <td className="td text-muted">{n.country || "US"}</td>
              <td className="td">
                <select className="input !py-1.5 max-w-[200px]" value={n.agent_id || ""} onChange={(e) => assign(n.id, e.target.value)}>
                  <option value="">— Unassigned —</option>
                  {agents.map((a) => <option key={a.id} value={a.id}>{a.name || a.email}</option>)}
                </select>
              </td>
              <td className="td"><Pill tone={n.status === "active" ? "g" : "b"}>{n.status || "available"}</Pill></td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="td text-muted2" colSpan={5}>{allowProvision ? "No numbers yet. Buy one or add an existing Twilio number." : "No numbers assigned to your account yet. Your provider will add them."}</td></tr>}
        </Table>
      </div>
      {buyOpen && <BuyModal onClose={() => setBuyOpen(false)} onDone={() => { setBuyOpen(false); reload(); }} toast={toast} />}
      {addOpen && <AddExisting onClose={() => setAddOpen(false)} onDone={() => { setAddOpen(false); reload(); }} toast={toast} />}
      {node}
    </>
  );
}

function BuyModal({ onClose, onDone, toast }: any) {
  const [area, setArea] = useState("");
  const [country, setCountry] = useState("US");
  const [results, setResults] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);

  async function search() {
    setBusy(true);
    try {
      const r = await callFn("twilio-numbers", { action: "search", country, areaCode: area });
      setResults(r.numbers || []);
      if (!r.numbers?.length) toast(r.message || "No numbers found (or Twilio not configured).", false);
    } catch (e: any) { toast(e?.message || "Search failed", false); }
    setBusy(false);
  }
  async function buy(e164: string) {
    try { await callFn("twilio-numbers", { action: "buy", e164, country }); toast("Number purchased"); onDone(); }
    catch (e: any) { toast(e?.message || "Buy failed", false); }
  }

  return (
    <Modal title="Buy a Twilio number" onClose={onClose}>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div><label className="label">Country</label><input className="input" value={country} onChange={(e) => setCountry(e.target.value)} /></div>
        <div><label className="label">Area code</label><input className="input" value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. 305" /></div>
      </div>
      <button className="btn btn-primary w-full mb-3" onClick={search} disabled={busy}>{busy ? "Searching…" : "Search"}</button>
      <div className="max-h-48 overflow-auto">
        {results.map((r) => (
          <div key={r.phoneNumber || r.e164} className="flex items-center justify-between border-t border-line py-2 text-sm">
            <span>{r.friendlyName || r.phoneNumber || r.e164}</span>
            <button className="btn btn-ghost !py-1 !px-3 text-xs" onClick={() => buy(r.phoneNumber || r.e164)}>Buy</button>
          </div>
        ))}
      </div>
    </Modal>
  );
}

function AddExisting({ onClose, onDone, toast }: any) {
  const [e164, setE164] = useState("");
  async function add() {
    try {
      await callFn("twilio-numbers", { action: "register", e164 });
      toast("Number added"); onDone();
    } catch (e: any) { toast(e?.message || "Add failed", false); }
  }
  return (
    <Modal title="Add existing Twilio number" onClose={onClose}>
      <label className="label">Number (E.164)</label>
      <input className="input mb-4" value={e164} onChange={(e) => setE164(e.target.value)} placeholder="+13055551234" />
      <button className="btn btn-primary w-full" onClick={add}>Add number</button>
    </Modal>
  );
}
