import { supabase } from "./supabase";

/** Call a Netlify Function at /api/<name>, attaching the Supabase access token. */
export async function callFn<T = any>(name: string, body?: any, method: string = "POST"): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const res = await fetch(`/api/${name}`, {
    method,
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: method === "GET" ? undefined : JSON.stringify(body || {}),
  });
  let json: any = null;
  try { json = await res.json(); } catch { /* ignore */ }
  if (!res.ok) {
    throw new Error(json?.error || `Request failed (${res.status})`);
  }
  return json as T;
}

export async function getJson<T = any>(name: string): Promise<T> {
  const res = await fetch(`/api/${name}`);
  return (await res.json()) as T;
}
