import { json, admin, caller, isAdmin, body, env } from "./_lib.mts";

function tw() {
  const sid = env("TWILIO_ACCOUNT_SID");
  const token = env("TWILIO_AUTH_TOKEN");
  if (!sid || !token) return null;
  return { sid, auth: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64") };
}

// POST { action: "search"|"buy"|"register", ... }
export default async (req: Request) => {
  const { user, profile } = await caller(req);
  if (!user || !profile) return json({ error: "Not signed in" }, 401);
  if (!isAdmin(profile) && profile.role !== "customer_owner") return json({ error: "Not allowed" }, 403);
  const b = await body(req);
  const sb = admin();
  const t = tw();

  if (b.action === "search") {
    if (!t) return json({ numbers: [], message: "Twilio is not configured." });
    const country = b.country || "US";
    const url = `https://api.twilio.com/2010-04-01/Accounts/${t.sid}/AvailablePhoneNumbers/${country}/Local.json?${b.areaCode ? `AreaCode=${encodeURIComponent(b.areaCode)}&` : ""}PageSize=10`;
    const r = await fetch(url, { headers: { authorization: t.auth } });
    const j = await r.json();
    if (!r.ok) return json({ numbers: [], message: j?.message || "Twilio search failed." });
    return json({ numbers: (j.available_phone_numbers || []).map((n: any) => ({ phoneNumber: n.phone_number, friendlyName: n.friendly_name })) });
  }

  if (b.action === "buy") {
    if (!t) return json({ error: "Twilio is not configured." }, 400);
    const form = new URLSearchParams({ PhoneNumber: b.e164 });
    const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${t.sid}/IncomingPhoneNumbers.json`, {
      method: "POST", headers: { authorization: t.auth, "content-type": "application/x-www-form-urlencoded" }, body: form,
    });
    const j = await r.json();
    if (!r.ok) return json({ error: j?.message || "Twilio purchase failed." }, 400);
    await sb.from("numbers").insert({
      e164: j.phone_number, provider: "twilio", twilio_sid: j.sid, country: b.country || "US", type: "local", status: "available",
      customer_id: profile.role === "customer_owner" ? profile.customer_id : null,
    });
    return json({ ok: true, e164: j.phone_number });
  }

  if (b.action === "register") {
    await sb.from("numbers").insert({
      e164: b.e164, provider: "twilio", country: b.country || "US", type: "local", status: "available",
      customer_id: profile.role === "customer_owner" ? profile.customer_id : null,
    });
    return json({ ok: true });
  }

  return json({ error: "Unknown action" }, 400);
};
