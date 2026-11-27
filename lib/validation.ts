// Validación de entradas. Programación convencional, sin IA.
// Todas las funciones son puras y están cubiertas por tests/etapa2.test.ts.
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}
export function isValidPassword(password: string): boolean {
  return password.length >= 6; // mínimo de Supabase Auth
}
export function isValidRating(rating: number): boolean {
  return Number.isInteger(rating) && rating >= 1 && rating <= 5;
}
/** Teléfono dominicano: 10 dígitos, opcionalmente con +1, espacios o guiones. */
export function isValidPhoneRD(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 10 || (digits.length === 11 && digits.startsWith('1'));
}
export function normalizePhoneRD(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) return digits.slice(1);
  return digits;
}
export function isValidCoordinates(lat: number | null | undefined, lng: number | null | undefined): boolean {
  if (lat == null || lng == null) return false;
  return lat >= 17.5 && lat <= 19.95 && lng >= -72.1 && lng <= -68.6; // bounding box de República Dominicana
}
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
export function isValidOfferDates(startsAt: string, endsAt: string, now = new Date()): { ok: boolean; reason?: string } {
  const s = new Date(startsAt).getTime();
  const e = new Date(endsAt).getTime();
  if (!Number.isFinite(s) || !Number.isFinite(e)) return { ok: false, reason: 'Fechas no válidas.' };
  if (e <= s) return { ok: false, reason: 'La fecha de vencimiento debe ser posterior al inicio.' };
  if (e <= now.getTime()) return { ok: false, reason: 'La oferta ya está vencida.' };
  return { ok: true };
}
export function isOfferActive(offer: { starts_at: string; ends_at: string; is_active: boolean }, now = new Date()): boolean {
  const t = now.getTime();
  return offer.is_active && new Date(offer.starts_at).getTime() <= t && new Date(offer.ends_at).getTime() > t;
}
/** Paginación simple por cliente (la DB ya pagina con .range en los servicios). */
export function paginate<T>(items: T[], page: number, pageSize: number): { pageItems: T[]; hasMore: boolean; totalPages: number } {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return { pageItems: items.slice(start, start + pageSize), hasMore: safePage < totalPages, totalPages };
}
/** Agrega estadísticas reales de un negocio a partir de conteos de la DB. Nada inventado. */
export function buildOwnerStats(input: {
  business_id: string; review_count: number; average_rating: number;
  favorites_count: number; active_offers_count: number; products_count: number;
}) {
  return { ...input, average_rating: Math.round(input.average_rating * 10) / 10 };
}
