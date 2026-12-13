import { admin, env } from "./_lib.mts";
import crypto from "node:crypto";

// POST (Stripe webhook). Verifies signature when STRIPE_WEBHOOK_SECRET is set,
// then marks the invoice paid + records a payment on checkout.session.completed.
export default async (req: Request) => {
  const payload = await req.text();
  const secret = env("STRIPE_WEBHOOK_SECRET");
  const sig = req.headers.get("stripe-signature") || "";

  if (secret) {
    try {
      const parts = Object.fromEntries(sig.split(",").map((kv) => kv.split("=")));
      const signed = `${parts.t}.${payload}`;
      const expected = crypto.createHmac("sha256", secret).update(signed).digest("hex");
      if (expected !== parts.v1) return new Response("bad signature", { status: 400 });
    } catch {
      return new Response("bad signature", { status: 400 });
    }
  }

  let event: any;
  try { event = JSON.parse(payload); } catch { return new Response("bad payload", { status: 400 }); }

  if (event.type === "checkout.session.completed") {
    const s = event.data.object;
    const invoiceId = s.metadata?.invoice_id;
    const sb = admin();
    if (invoiceId) {
      await sb.from("invoices").update({ status: "paid" }).eq("id", invoiceId);
      const { data: inv } = await sb.from("invoices").select("customer_id,amount").eq("id", invoiceId).maybeSingle();
      await sb.from("payments").insert({
        customer_id: inv?.customer_id || null, invoice_id: invoiceId, amount: inv?.amount || 0,
        provider: "stripe", provider_ref: s.payment_intent || s.id, status: "succeeded",
      });
      if (inv?.customer_id) await sb.from("customers").update({ payment_status: "paid" }).eq("id", inv.customer_id);
    }
  }
  return new Response("ok", { status: 200 });
};
