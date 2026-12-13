import { json, admin, caller, body, env } from "./_lib.mts";

// POST { to, body } -> send an SMS via Twilio from the agent's/customer's number
export default async (req: Request) => {
  const { user, profile } = await caller(req);
  if (!user || !profile) return json({ error: "Not signed in" }, 401);
  const b = await body(req);
  const sid = env("TWILIO_ACCOUNT_SID");
  const token = env("TWILIO_AUTH_TOKEN");
  if (!sid || !token) return json({ sent: false, message: "Twilio is not configured." });

  const sb = admin();
  // pick a From number: the agent's caller id, else any customer number
  let from: string | null = null;
  const { data: agent } = await sb.from("agents").select("caller_id_e164,customer_id").eq("profile_id", user.id).maybeSingle();
  from = agent?.caller_id_e164 || null;
  if (!from) {
    const { data: num } = await sb.from("numbers").select("e164").limit(1).maybeSingle();
    from = num?.e164 || null;
  }
  if (!from) return json({ sent: false, message: "No sending number configured." });

  const auth = "Basic " + Buffer.from(`${sid}:${token}`).toString("base64");
  const form = new URLSearchParams({ To: b.to, From: from, Body: b.body });
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST", headers: { authorization: auth, "content-type": "application/x-www-form-urlencoded" }, body: form,
  });
  const j = await r.json();
  if (!r.ok) return json({ sent: false, message: j?.message || "Twilio send failed." });

  await sb.from("messages").insert({
    direction: "outbound", from_e164: from, to_e164: b.to, body: b.body, status: j.status || "sent",
    agent_id: agent ? undefined : undefined, customer_id: profile.customer_id || null, twilio_sid: j.sid,
  }).then(() => {}, () => {});
  return json({ sent: true, sid: j.sid, status: j.status });
};
