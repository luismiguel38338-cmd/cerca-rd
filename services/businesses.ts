import { getSupabase, isSupabaseConfigured } from '../lib/supabase';
import { isValidRating } from '../lib/validation';
import type { Business, BusinessHour, BusinessPhoto, Offer, ProductService, Review } from '../types';
// Lee negocios reales de Supabase con PostGIS (ST_Distance). Si no hay DB, devuelve [] y el estado.
export async function fetchNearbyBusinesses(lat: number, lng: number, radiusKm = 25): Promise<{ businesses: Business[]; configured: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { businesses: [], configured: false };
  const supabase = getSupabase()!;
  const { data, error } = await supabase.rpc('businesses_nearby', { p_lat: lat, p_lng: lng, p_radius_km: radiusKm });
  if (error) return { businesses: [], configured: true, error: error.message };
  return { businesses: (data ?? []) as Business[], configured: true };
}
export async function fetchBusinesses(page = 1, pageSize = 10): Promise<{ businesses: Business[]; configured: boolean; error?: string; hasMore: boolean }> {
  if (!isSupabaseConfigured) return { businesses: [], configured: false, hasMore: false };
  const supabase = getSupabase()!;
  const from = (page - 1) * pageSize;
  const { data, error } = await supabase.from('businesses').select('*').eq('is_active', true).order('created_at', { ascending: false }).range(from, from + pageSize - 1); // range es inclusivo en ambos extremos
  if (error) return { businesses: [], configured: true, error: error.message, hasMore: false };
  return { businesses: (data ?? []) as Business[], configured: true, hasMore: (data ?? []).length === pageSize };
}
export interface BusinessDetail {
  business: Business; hours: BusinessHour[]; photos: BusinessPhoto[];
  products: ProductService[]; offers: Offer[]; reviews: Review[];
}
export async function fetchBusinessById(id: string): Promise<{ detail: BusinessDetail | null; configured: boolean; error?: string }> {
  if (!isSupabaseConfigured) return { detail: null, configured: false };
  const supabase = getSupabase()!;
  const [biz, hours, photos, products, offers, reviews] = await Promise.all([
    supabase.from('businesses').select('*').eq('id', id).eq('is_active', true).single(),
    supabase.from('business_hours').select('*').eq('business_id', id).order('day_of_week'),
    supabase.from('business_photos').select('*').eq('business_id', id).order('sort_order'),
    supabase.from('products_services').select('*').eq('business_id', id).eq('is_available', true),
    supabase.from('offers').select('*').eq('business_id', id).eq('is_active', true).gt('ends_at', new Date().toISOString()).order('ends_at'),
    supabase.from('reviews').select('*, review_replies(*)').eq('business_id', id).eq('is_visible', true).order('created_at', { ascending: false }),
  ]);
  if (biz.error || !biz.data) return { detail: null, configured: true, error: biz.error?.message ?? 'Negocio no encontrado.' };
  const reviewsWithReplies: Review[] = (reviews.data ?? []).map((r: any) => ({
    ...r, replies: (r.review_replies ?? []).map((x: any) => ({ id: x.id, review_id: x.review_id, owner_id: x.owner_id, reply: x.reply, created_at: x.created_at })),
  }));
  return {
    detail: {
      business: biz.data as Business,
      hours: (hours.data ?? []) as BusinessHour[],
      photos: (photos.data ?? []) as BusinessPhoto[],
      products: (products.data ?? []) as ProductService[],
      offers: (offers.data ?? []) as Offer[],
      reviews: reviewsWithReplies,
    },
    configured: true,
  };
}
export async function fetchBusinessHours(businessIds: string[]): Promise<Record<string, BusinessHour[]>> {
  if (!isSupabaseConfigured || businessIds.length === 0) return {};
  const supabase = getSupabase()!;
  const { data } = await supabase.from('business_hours').select('*').in('business_id', businessIds);
  const map: Record<string, BusinessHour[]> = {};
  for (const h of (data ?? []) as BusinessHour[]) { (map[h.business_id] ??= []).push(h); }
  return map;
}
/** Ofertas activas (no vencidas) de varios negocios, para el filtro "Con ofertas". */
export async function fetchActiveOfferBusinessIds(): Promise<string[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = getSupabase()!;
  const { data } = await supabase.from('offers').select('business_id').eq('is_active', true).gt('ends_at', new Date().toISOString());
  return [...new Set((data ?? []).map((o: any) => o.business_id as string))];
}
// ---- Reseñas ----
export async function submitReview(businessId: string, rating: number, comment: string) {
  if (!isValidRating(rating)) throw new Error('La calificación debe ser de 1 a 5 estrellas.');
  if (comment.trim().length > 1000) throw new Error('El comentario no puede pasar de 1000 caracteres.');
  const s = getSupabase(); if (!s) throw new Error('Supabase no configurado todavía.');
  const { data: { user } } = await s.auth.getUser();
  if (!user) throw new Error('Debes iniciar sesión para dejar una reseña.');
  // Una reseña por usuario y negocio (unique en la DB): upsert actualiza la existente.
  const { data, error } = await s.from('reviews').upsert(
    { business_id: businessId, user_id: user.id, rating, comment: comment.trim() || null },
    { onConflict: 'business_id,user_id' },
  ).select().single();
  if (error) throw new Error(error.message);
  return data;
}
export async function reportReview(reviewId: string, businessId: string, reason: string) {
  if (!reason.trim()) throw new Error('Escribe el motivo de la denuncia.');
  const s = getSupabase(); if (!s) throw new Error('Supabase no configurado todavía.');
  const { data: { user } } = await s.auth.getUser();
  if (!user) throw new Error('Debes iniciar sesión para denunciar.');
  const { data, error } = await s.from('reports').insert({ reporter_id: user.id, review_id: reviewId, business_id: businessId, reason: reason.trim(), status: 'pending' }).select().single();
  if (error) throw new Error(error.message);
  return data;
}
// ---- Favoritos (sincronizados por cuenta) ----
export async function fetchFavorites() {
  const s = getSupabase(); if (!s) throw new Error('Supabase no configurado todavía.');
  const { data: { user } } = await s.auth.getUser();
  if (!user) throw new Error('Debes iniciar sesión para ver tus favoritos.');
  const { data, error } = await s.from('favorites').select('*, businesses(*)').eq('user_id', user.id).order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((f: any) => ({ id: f.id, user_id: f.user_id, business_id: f.business_id, list_name: f.list_name, created_at: f.created_at, business: f.businesses as Business }));
}
export async function isFavorite(businessId: string): Promise<boolean> {
  const s = getSupabase(); if (!s) return false;
  const { data: { user } } = await s.auth.getUser();
  if (!user) return false;
  const { data } = await s.from('favorites').select('id').eq('user_id', user.id).eq('business_id', businessId).maybeSingle();
  return data != null;
}
/** Devuelve true si quedó guardado, false si se quitó. */
export async function toggleFavorite(businessId: string, listName = 'Favoritos'): Promise<boolean> {
  const s = getSupabase(); if (!s) throw new Error('Supabase no configurado todavía.');
  const { data: { user } } = await s.auth.getUser();
  if (!user) throw new Error('Debes iniciar sesión para guardar favoritos.');
  const { data } = await s.from('favorites').select('id').eq('user_id', user.id).eq('business_id', businessId).maybeSingle();
  if (data) {
    const { error } = await s.from('favorites').delete().eq('id', data.id);
    if (error) throw new Error(error.message);
    return false;
  }
  const { error } = await s.from('favorites').insert({ user_id: user.id, business_id: businessId, list_name: listName });
  if (error) throw new Error(error.message);
  return true;
}
