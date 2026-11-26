import { createClient } from "@supabase/supabase-js";
import { ORPCError } from "@orpc/server";

export function serverSupabase() {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export function requireSupabase() {
  const db = serverSupabase();
  if (!db) throw new ORPCError("SERVICE_UNAVAILABLE", { message: "Supabase is not configured." });
  return db;
}
