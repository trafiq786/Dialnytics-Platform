import { json, admin, caller, body, env } from "./_lib.mts";

// POST { invoice_id } -> create a Stripe Checkout session for an invoice
export default async (req: Request) => {
  const { user } = await caller(req);
  if (!user) return json({ error: "Not signed in" }, 401);
  const sk = env("STRIPE_SECRET_KEY");
  if (!sk) return json({ url: null, message: "Billing (Stripe) is not configured yet." });
  const b = await body(req);
  const sb = admin();

  const { data: inv } = await sb.from("invoices").select("*").eq("id", b.invoice_id).maybeSingle();
  if (!inv) return json({ error: "Invoice not found" }, 404);

  const origin = req.headers.get("origin") || "";
  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("success_url", `${origin}/customer/billing?paid=1`);
  form.set("cancel_url", `${origin}/customer/billing`);
  form.set("line_items[0][quantity]", "1");
  form.set("line_items[0][price_data][currency]", "usd");
  form.set("line_items[0][price_data][unit_amount]", String(Math.round(Number(inv.amount || 0) * 100)));
  form.set("line_items[0][price_data][product_data][name]", `Invoice ${inv.number || inv.id}`);
  form.set("metadata[invoice_id]", inv.id);

  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { authorization: `Bearer ${sk}`, "content-type": "application/x-www-form-urlencoded" },
    body: form,
  });
  const j = await r.json();
  if (!r.ok) return json({ url: null, message: j?.error?.message || "Stripe error" });
  return json({ url: j.url });
};
