import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let cachedAnon: SupabaseClient | null = null;
let cachedService: SupabaseClient | null = null;

export function getSupabaseAnon(): SupabaseClient | null {
  if (!url || !anonKey) return null;
  cachedAnon ??= createClient(url, anonKey, { auth: { persistSession: false } });
  return cachedAnon;
}

export function getSupabaseService(): SupabaseClient | null {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  cachedService ??= createClient(url, serviceKey, { auth: { persistSession: false } });
  return cachedService;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(url && anonKey);
}
