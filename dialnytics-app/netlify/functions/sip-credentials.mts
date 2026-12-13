import { json, admin, caller, isAdmin, body } from "./_lib.mts";

// POST /api/sip-credentials
//  - default (agent): returns the signed-in agent's own sip_username + sip_password
//  - { action: "set", agent_id, sip_username, sip_password, caller_id_e164 }: admin/owner sets creds
export default async (req: Request) => {
  const { user, profile } = await caller(req);
  if (!user || !profile) return json({ error: "Not signed in" }, 401);
  const b = await body(req);
  const sb = admin();

  if (b.action === "set") {
    // Authorize: admin, or the owner of the agent's customer
    const { data: agent } = await sb.from("agents").select("id,customer_id").eq("id", b.agent_id).maybeSingle();
    if (!agent) return json({ error: "Agent not found" }, 404);
    const owner = profile.role === "customer_owner" && profile.customer_id === agent.customer_id;
    if (!isAdmin(profile) && !owner) return json({ error: "Not allowed" }, 403);

    const upd: any = {};
    if (b.sip_username !== undefined) upd.sip_username = b.sip_username;
    if (b.caller_id_e164 !== undefined) upd.caller_id_e164 = b.caller_id_e164;
    if (Object.keys(upd).length) {
      const { error } = await sb.from("agents").update(upd).eq("id", b.agent_id);
      if (error) return json({ error: error.message }, 500);
    }
    if (b.sip_password) {
      const { error } = await sb.from("agent_sip_secrets").upsert(
        { agent_id: b.agent_id, sip_password: b.sip_password, updated_at: new Date().toISOString(), updated_by: user.id },
        { onConflict: "agent_id" }
      );
      if (error) return json({ error: "Could not save the SIP password. Has the agent_sip_secrets migration been applied?" }, 500);
    }
    return json({ ok: true });
  }

  // default: return this agent's own credentials
  const { data: agent } = await sb.from("agents").select("id,sip_username").eq("profile_id", user.id).maybeSingle();
  if (!agent?.sip_username) return json({ error: "No SIP credentials set for this agent yet." }, 404);
  const { data: secret } = await sb.from("agent_sip_secrets").select("sip_password").eq("agent_id", agent.id).maybeSingle();
  if (!secret?.sip_password) return json({ error: "No SIP password set for this agent yet." }, 404);
  return json({ sip_username: agent.sip_username, sip_password: secret.sip_password });
};
