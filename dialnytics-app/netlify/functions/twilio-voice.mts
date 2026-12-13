import { admin } from "./_lib.mts";

// Twilio Voice webhook for inbound calls. Point each Twilio number's Voice URL here.
// It records an inbound 'ringing' call row (which the app picks up via Supabase realtime)
// and returns TwiML that routes the call into ConnexCS / to the assigned agent's SIP user.
export default async (req: Request) => {
  const form = new URLSearchParams(await req.text());
  const from = form.get("From") || "";
  const to = form.get("To") || "";
  const sb = admin();

  // find the number + assigned agent
  const { data: num } = await sb.from("numbers").select("id,agent_id,customer_id").eq("e164", to).maybeSingle();
  let sipUser: string | null = null;
  if (num?.agent_id) {
    const { data: agent } = await sb.from("agents").select("sip_username").eq("id", num.agent_id).maybeSingle();
    sipUser = agent?.sip_username || null;
    await sb.from("calls").insert({
      agent_id: num.agent_id, customer_id: num.customer_id, direction: "inbound",
      from_e164: from, to_e164: to, status: "ringing", started_at: new Date().toISOString(),
    }).then(() => {}, () => {});
  }

  const domain = process.env.SIP_DOMAIN || "";
  const twiml = sipUser && domain
    ? `<?xml version="1.0" encoding="UTF-8"?><Response><Dial><Sip>sip:${sipUser}@${domain}</Sip></Dial></Response>`
    : `<?xml version="1.0" encoding="UTF-8"?><Response><Say>Sorry, no agent is available right now. Please call back later.</Say></Response>`;

  return new Response(twiml, { status: 200, headers: { "content-type": "text/xml" } });
};
