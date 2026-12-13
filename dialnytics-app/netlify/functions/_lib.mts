// Shared helpers for Netlify Functions (v2, Web Request/Response).
import { createClient, SupabaseClient } from "@supabase/supabase-js";

export function json(body: any, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export function env(name: string): string | undefined {
  return process.env[name];
}

/** Service-role client (bypasses RLS). Throws if not configured. */
export function admin(): SupabaseClient {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase service role not configured");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Resolve the caller from the Bearer token: returns { user, profile }. */
export async function caller(req: Request) {
  const authz = req.headers.get("authorization") || "";
  const token = authz.replace(/^Bearer\s+/i, "");
  if (!token) return { user: null, profile: null };
  const sb = admin();
  const { data } = await sb.auth.getUser(token);
  const user = data?.user || null;
  if (!user) return { user: null, profile: null };
  const { data: profile } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return { user, profile };
}

export function isAdmin(profile: any) {
  return profile && (profile.role === "super_admin" || profile.role === "sub_admin");
}

export async function body(req: Request): Promise<any> {
  try { return await req.json(); } catch { return {}; }
}

export function rand(n = 16) {
  const c = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let s = "";
  for (let i = 0; i < n; i++) s += c[Math.floor(Math.random() * c.length)];
  return s;
}
