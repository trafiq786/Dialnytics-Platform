import { supabase } from "./supabase";

/** Call a Netlify Function at /api/<name>, attaching the Supabase access token. */
export async function callFn<T = any>(name: string, body?: any, method: string = "POST"): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  let res: Response;
  try {
    res = await fetch(`/api/${name}`, {
      method,
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: method === "GET" ? undefined : JSON.stringify(body || {}),
      signal: ctrl.signal,
    });
  } catch (e: any) {
    clearTimeout(timer);
    if (e?.name === "AbortError")
      throw new Error("Server did not respond (timeout). Check Netlify env vars (SUPABASE_SERVICE_ROLE_KEY) and the function logs.");
    throw new Error(e?.message || "Network error");
  }
  clearTimeout(timer);
  let json: any = null;
  const text = await res.text().catch(() => "");
  try { json = text ? JSON.parse(text) : null; } catch { /* non-JSON (e.g. HTML error page) */ }
  if (!res.ok) {
    throw new Error(json?.error || `Request failed (${res.status})${text && !json ? ` — ${text.slice(0, 120)}` : ""}`);
  }
  return json as T;
}

export async function getJson<T = any>(name: string): Promise<T> {
  const res = await fetch(`/api/${name}`);
  return (await res.json()) as T;
}
