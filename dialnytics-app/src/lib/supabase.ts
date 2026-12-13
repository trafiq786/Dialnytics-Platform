import { createClient, SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** True when the app is wired to a real Supabase project. */
export const isConfigured = Boolean(url && anon);

/**
 * Supabase client. When env vars are missing we still export a client pointed at
 * a dummy URL so imports don't crash; guard real calls with `isConfigured`.
 */
export const supabase: SupabaseClient = createClient(
  url || "https://placeholder.supabase.co",
  anon || "public-anon-placeholder",
  { auth: { persistSession: true, autoRefreshToken: true } }
);
