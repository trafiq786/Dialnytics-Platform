import { json, admin, caller, isAdmin, body } from "./_lib.mts";

// POST { number_id, agent_id | null } -> assign/unassign a number to an agent
export default async (req: Request) => {
  const { user, profile } = await caller(req);
  if (!user || !profile) return json({ error: "Not signed in" }, 401);
  const b = await body(req);
  const sb = admin();

  const { data: num } = await sb.from("numbers").select("id,customer_id").eq("id", b.number_id).maybeSingle();
  if (!num) return json({ error: "Number not found" }, 404);

  // authorize
  const owner = profile.role === "customer_owner" && profile.customer_id && profile.customer_id === num.customer_id;
  if (!isAdmin(profile) && !owner) return json({ error: "Not allowed" }, 403);

  let callerId: string | null = null;
  if (b.agent_id) {
    const { data: agent } = await sb.from("agents").select("id,customer_id").eq("id", b.agent_id).maybeSingle();
    if (!agent) return json({ error: "Agent not found" }, 404);
    // get the number's e164 to set as the agent's caller id
    const { data: full } = await sb.from("numbers").select("e164").eq("id", b.number_id).maybeSingle();
    callerId = full?.e164 || null;
  }

  const { error: e1 } = await sb.from("numbers").update({
    agent_id: b.agent_id || null,
    status: b.agent_id ? "active" : "available",
  }).eq("id", b.number_id);
  if (e1) return json({ error: e1.message }, 500);

  if (b.agent_id && callerId) {
    await sb.from("agents").update({ caller_id_e164: callerId }).eq("id", b.agent_id);
  }
  return json({ ok: true });
};
