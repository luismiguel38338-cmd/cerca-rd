import { getSupabase, isSupabaseConfigured } from '../lib/supabase';
import type { Business } from '../types';
// Lee negocios reales de Supabase con PostGIS (ST_Distance). Si no hay DB, devuelve [] y el estado.
export async function fetchNearbyBusinesses(lat: number, lng: number, radiusKm = 25): Promise<{ businesses: Business[]; configured: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { businesses: [], configured: false };
  const supabase = getSupabase()!;
  const { data, error } = await supabase.rpc('businesses_nearby', { p_lat: lat, p_lng: lng, p_radius_km: radiusKm });
  if (error) return { businesses: [], configured: true, error: error.message };
  return { businesses: (data ?? []) as Business[], configured: true };
}
export async function fetchBusinesses(): Promise<{ businesses: Business[]; configured: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { businesses: [], configured: false };
  const supabase = getSupabase()!;
  const { data, error } = await supabase.from('businesses').select('*').eq('is_active', true).order('created_at', { ascending: false }).limit(100);
  if (error) return { businesses: [], configured: true, error: error.message };
  return { businesses: (data ?? []) as Business[], configured: true };
}
