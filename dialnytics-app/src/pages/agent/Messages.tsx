import { useState } from "react";
import { PageHead, useToast } from "../../components/ui";
import { callFn } from "../../lib/api";

export default function Messages() {
  const { toast, node } = useToast();
  const [to, setTo] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    if (!to || !body) return;
    setBusy(true);
    try {
      const r = await callFn("sms", { to, body });
      if (r.sent) { toast("Message sent"); setBody(""); }
      else toast(r.message || "SMS not configured / failed.", false);
    } catch (e: any) { toast(e?.message || "Send failed", false); }
    setBusy(false);
  }

  return (
    <>
      <PageHead title="Messages" sub="Send SMS from your number (Twilio)" />
      <div className="card p-4 max-w-xl">
        <label className="label">To (E.164)</label>
        <input className="input mb-3" value={to} onChange={(e) => setTo(e.target.value)} placeholder="+13055551234" />
        <label className="label">Message</label>
        <textarea className="input min-h-[120px] mb-3" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Hi, following up on our call…" />
        <button className="btn btn-primary" disabled={busy} onClick={send}>{busy ? "Sending…" : "Send SMS"}</button>
      </div>
      {node}
    </>
  );
}
