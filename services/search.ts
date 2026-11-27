import type { Business, BusinessHour, SearchParams } from '../types';
import { haversineKm, isOpenNow } from '../lib/geo';
// Filtra negocios REALES que vengan de la base de datos. No inventa negocios.
export function searchBusinesses(all: Business[], params: SearchParams): Business[] {
  const q = (params.query ?? '').trim().toLowerCase();
  let list = all.filter((b) => b.is_active);
  if (q) {
    list = list.filter((b) =>
      [b.name, b.description ?? '', b.city ?? '', b.municipality ?? '', b.sector ?? ''].join(' ').toLowerCase().includes(q));
  }
  if (params.categorySlug) {
    // El llamador resuelve slug -> category_id; aquí se filtra por id si se pasa como slug de categoría en name
    list = list.filter((b) => b.category_id === params.categorySlug);
  }
  if (params.city) list = list.filter((b) => (b.city ?? '').toLowerCase().includes(params.city!.toLowerCase()));
  if (params.municipality) list = list.filter((b) => (b.municipality ?? '').toLowerCase().includes(params.municipality!.toLowerCase()));
  if (params.sector) list = list.filter((b) => (b.sector ?? '').toLowerCase().includes(params.sector!.toLowerCase()));
  if (params.lat != null && params.lng != null) {
    list = list.map((b) => ({ ...b, distance_km: b.latitude != null && b.longitude != null ? haversineKm(params.lat!, params.lng!, b.latitude, b.longitude) : null }));
    if (params.radiusKm) list = list.filter((b) => b.distance_km != null && b.distance_km <= params.radiusKm!);
  }
  switch (params.filter) {
    case 'closest': list.sort((a, b) => (a.distance_km ?? 9999) - (b.distance_km ?? 9999)); break;
    case 'top_rated': list.sort((a, b) => b.average_rating - a.average_rating || b.review_count - a.review_count); break;
    case 'popular': list.sort((a, b) => b.review_count - a.review_count); break;
    case 'offers': break; // el llamador filtra por business_ids con ofertas activas (fetchActiveOfferBusinessIds)
    default: list.sort((a, b) => (a.distance_km ?? 9999) - (b.distance_km ?? 9999));
  }
  return list;
}
/** Filtra por "Abiertos ahora" usando los horarios reales de la DB. */
export function filterOpenNow(businesses: Business[], hoursByBusiness: Record<string, BusinessHour[]>, now = new Date()): Business[] {
  return businesses.filter((b) => {
    const hours = hoursByBusiness[b.id];
    if (!hours || hours.length === 0) return false; // sin horarios, no se afirma que está abierto
    return isOpenNow(hours, now);
  });
}
/** Filtra por negocios con ofertas activas (ids reales de la DB). */
export function filterWithOffers(businesses: Business[], offerBusinessIds: string[]): Business[] {
  const set = new Set(offerBusinessIds);
  return businesses.filter((b) => set.has(b.id));
}
export function activeOffers<T extends { ends_at: string; is_active: boolean }>(offers: T[], now = new Date()): T[] {
  return offers.filter((o) => o.is_active && new Date(o.ends_at).getTime() > now.getTime());
}
