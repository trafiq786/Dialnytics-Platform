import { json, admin, caller, isAdmin, body } from "./_lib.mts";

// POST { customer_id, email, password, name } -> create an owner login for a customer (admin only)
export default async (req: Request) => {
  const { user, profile } = await caller(req);
  if (!user || !profile) return json({ error: "Not signed in" }, 401);
  if (!isAdmin(profile)) return json({ error: "Admins only" }, 403);
  const b = await body(req);
  if (!b.customer_id || !b.email || !b.password) return json({ error: "Missing fields" }, 400);

  const sb = admin();
  const { data: created, error: aerr } = await sb.auth.admin.createUser({
    email: b.email, password: b.password, email_confirm: true, user_metadata: { full_name: b.name },
  });
  if (aerr) {
    if (/already/i.test(aerr.message)) return json({ error: "A user with this email already exists." }, 409);
    return json({ error: aerr.message }, 500);
  }
  const uid = created.user!.id;
  const { error: perr } = await sb.from("profiles").upsert({
    id: uid, role: "customer_owner", full_name: b.name || null, email: b.email, customer_id: b.customer_id,
  });
  if (perr) { await sb.auth.admin.deleteUser(uid); return json({ error: perr.message }, 500); }
  return json({ ok: true, user_id: uid });
};
