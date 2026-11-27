import { createClient, SupabaseClient } from '@supabase/supabase-js';
const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const isSupabaseConfigured = Boolean(url && anonKey && url.startsWith('https://') && !url.includes('TU-PROYECTO'));
let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) client = createClient(url, anonKey);
  return client;
}
// NUNCA usar la service_role key en el cliente. Solo anon key pública.
