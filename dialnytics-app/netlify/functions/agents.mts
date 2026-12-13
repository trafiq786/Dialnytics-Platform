import { json, admin, caller, isAdmin, body } from "./_lib.mts";

// POST { action: "create", name, email, password, feat_recording, feat_ai, customer_id? }
export default async (req: Request) => {
  const { user, profile } = await caller(req);
  if (!user || !profile) return json({ error: "Not signed in" }, 401);
  const b = await body(req);
  const sb = admin();

  // determine target customer
  let customerId = b.customer_id || (profile.role === "customer_owner" ? profile.customer_id : null);
  if (!isAdmin(profile) && profile.role !== "customer_owner") return json({ error: "Not allowed" }, 403);
  if (!customerId) return json({ error: "No customer selected" }, 400);

  // seat limit check for owners
  if (!isAdmin(profile)) {
    const [{ count }, { data: cust }] = await Promise.all([
      sb.from("agents").select("id", { count: "exact", head: true }).eq("customer_id", customerId),
      sb.from("customers").select("seat_limit").eq("id", customerId).maybeSingle(),
    ]);
    if (cust?.seat_limit && (count || 0) >= cust.seat_limit) {
      return json({ error: `Seat limit reached (${cust.seat_limit}).` }, 400);
    }
  }

  let profileId: string | null = null;
  if (b.email && b.password) {
    const { data: created, error: aerr } = await sb.auth.admin.createUser({
      email: b.email, password: b.password, email_confirm: true, user_metadata: { full_name: b.name },
    });
    if (aerr && !/already/i.test(aerr.message)) return json({ error: aerr.message }, 500);
    if (created?.user) {
      profileId = created.user.id;
      await sb.from("profiles").upsert({ id: profileId, role: "agent", full_name: b.name, email: b.email, customer_id: customerId });
    }
  }

  const { error } = await sb.from("agents").insert({
    customer_id: customerId, profile_id: profileId, name: b.name, email: b.email,
    feat_recording: b.feat_recording ?? true, feat_ai: b.feat_ai ?? false, is_active: true, presence: "offline",
  });
  if (error) return json({ error: error.message }, 500);
  return json({ ok: true });
};
