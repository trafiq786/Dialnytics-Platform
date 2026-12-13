import { json, admin, body } from "./_lib.mts";

// POST { business, name, email, phone, password } -> self-signup (pending)
export default async (req: Request) => {
  const b = await body(req);
  if (!b.email || !b.password || !b.business) return json({ error: "Missing required fields" }, 400);
  if ((b.password || "").length < 8) return json({ error: "Password must be at least 8 characters" }, 400);
  if (b.company_website) return json({ ok: true }); // honeypot

  const sb = admin();
  // 1) create confirmed auth user
  const { data: created, error: aerr } = await sb.auth.admin.createUser({
    email: b.email, password: b.password, email_confirm: true,
    user_metadata: { full_name: b.name },
  });
  if (aerr) {
    if (/already/i.test(aerr.message)) return json({ error: "An account with this email already exists." }, 409);
    return json({ error: aerr.message }, 500);
  }
  const userId = created.user!.id;

  // 2) pending customer
  const { data: cust, error: cerr } = await sb.from("customers").insert({
    name: b.business, email: b.email, phone: b.phone || null, contact_name: b.name || null,
    status: "pending", payment_status: "no_plan", signup_source: "self_signup",
  }).select("id").maybeSingle();
  if (cerr) { await sb.auth.admin.deleteUser(userId); return json({ error: cerr.message }, 500); }

  // 3) owner profile
  const { error: perr } = await sb.from("profiles").upsert({
    id: userId, role: "customer_owner", full_name: b.name || null, email: b.email, customer_id: cust!.id,
  });
  if (perr) { await sb.auth.admin.deleteUser(userId); return json({ error: perr.message }, 500); }

  // 4) inquiry record (optional)
  await sb.from("inquiries").insert({
    name: b.name, email: b.email, phone: b.phone || null, company: b.business, customer_id: cust!.id,
    source: "self_signup", status: "new", message: "Self signup",
  }).then(() => {}, () => {});

  return json({ ok: true });
};
