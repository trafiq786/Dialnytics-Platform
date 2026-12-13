import { json, admin, caller, body, env } from "./_lib.mts";

// POST { call_id, on } -> toggle recording on ConnexCS; store a recording_ref when available.
export default async (req: Request) => {
  const { user } = await caller(req);
  if (!user) return json({ error: "Not signed in" }, 401);
  const b = await body(req);
  const token = env("CONNEXCS_API_TOKEN");
  const sb = admin();

  if (!token) {
    // Keep the UI's recording state even if ConnexCS isn't reachable.
    return json({ configured: false, on: !!b.on });
  }

  // Placeholder ConnexCS call — adjust the endpoint to your ConnexCS account's recording API.
  // We store a reference so the recording can be fetched from ConnexCS later.
  try {
    const ref = `connexcs:${b.call_id || "live"}:${Date.now()}`;
    if (b.call_id && b.on) {
      await sb.from("calls").update({ recording_ref: ref }).eq("id", b.call_id);
    }
    return json({ configured: true, on: !!b.on, recording_ref: b.on ? ref : null });
  } catch (e: any) {
    return json({ configured: true, on: !!b.on, error: e?.message });
  }
};
