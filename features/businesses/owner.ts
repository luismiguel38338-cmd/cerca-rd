import { getSupabase } from '../../lib/supabase';
import { isValidPhoneRD, isValidCoordinates, slugify } from '../../lib/validation';
import type { BusinessFormInput, OfferInput, OwnerStats, ProductService, BusinessHour } from '../../types';
// Panel del propietario. Todo va a Supabase; el negocio queda en revisión
// (is_verified=false) hasta que un administrador lo verifique. Nada simulado.

async function requireUser() {
  const s = getSupabase(); if (!s) throw new Error('Supabase no configurado todavía.');
  const { data: { user } } = await s.auth.getUser();
  if (!user) throw new Error('Debes iniciar sesión para gestionar negocios.');
  return { s, user };
}
function validateBusinessInput(input: BusinessFormInput) {
  if (!input.name?.trim()) throw new Error('El nombre comercial es obligatorio.');
  if (!input.category_id) throw new Error('Elige una categoría.');
  if (input.phone && !isValidPhoneRD(input.phone)) throw new Error('El teléfono no es válido (10 dígitos, República Dominicana).');
  if (input.whatsapp && !isValidPhoneRD(input.whatsapp)) throw new Error('El WhatsApp no es válido (10 dígitos).');
  if (input.latitude != null && input.longitude != null && !isValidCoordinates(input.latitude, input.longitude)) {
    throw new Error('Las coordenadas están fuera de República Dominicana.');
  }
  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email)) throw new Error('El correo no es válido.');
}
export async function registerBusiness(input: BusinessFormInput) {
  validateBusinessInput(input);
  const { s, user } = await requireUser();
  const slugBase = slugify(input.name);
  const slug = `${slugBase}-${Date.now().toString(36)}`;
  const { data, error } = await s.from('businesses').insert({
    ...input, slug, owner_id: user.id, is_verified: false, is_active: true,
  }).select().single();
  if (error) throw new Error(error.message);
  return data;
}
export async function updateBusiness(businessId: string, input: Partial<BusinessFormInput>) {
  if (input.name !== undefined && !input.name.trim()) throw new Error('El nombre no puede estar vacío.');
  if (input.phone && !isValidPhoneRD(input.phone)) throw new Error('El teléfono no es válido.');
  const { s, user } = await requireUser();
  const { data, error } = await s.from('businesses').update(input).eq('id', businessId).eq('owner_id', user.id).select().single();
  if (error) throw new Error(error.message);
  return data;
}
export async function fetchMyBusinesses() {
  const { s, user } = await requireUser();
  const { data, error } = await s.from('businesses').select('*').eq('owner_id', user.id).order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}
export async function saveBusinessHours(businessId: string, hours: BusinessHour[]) {
  const { s } = await requireUser();
  await s.from('business_hours').delete().eq('business_id', businessId);
  const rows = hours.map((h) => ({ business_id: businessId, day_of_week: h.day_of_week, open_time: h.is_closed ? null : h.open_time, close_time: h.is_closed ? null : h.close_time, is_closed: h.is_closed }));
  const { error } = await s.from('business_hours').insert(rows);
  if (error) throw new Error(error.message);
}
export async function addProduct(businessId: string, product: Omit<ProductService, 'id' | 'business_id'>) {
  if (!product.name?.trim()) throw new Error('El nombre del producto o servicio es obligatorio.');
  if (product.price != null && product.price < 0) throw new Error('El precio no puede ser negativo.');
  const { s } = await requireUser();
  const { data, error } = await s.from('products_services').insert({ ...product, business_id: businessId }).select().single();
  if (error) throw new Error(error.message);
  return data;
}
export async function removeProduct(productId: string) {
  const { s } = await requireUser();
  const { error } = await s.from('products_services').delete().eq('id', productId);
  if (error) throw new Error(error.message);
}
export async function addOffer(businessId: string, offer: OfferInput) {
  if (!offer.title?.trim()) throw new Error('El título de la oferta es obligatorio.');
  if (offer.discount_percent != null && (offer.discount_percent < 1 || offer.discount_percent > 100)) {
    throw new Error('El descuento debe estar entre 1 y 100%.');
  }
  if (new Date(offer.ends_at).getTime() <= new Date(offer.starts_at).getTime()) {
    throw new Error('La fecha de vencimiento debe ser posterior al inicio.');
  }
  if (new Date(offer.ends_at).getTime() <= Date.now()) throw new Error('La oferta ya está vencida.');
  const { s } = await requireUser();
  const { data, error } = await s.from('offers').insert({ ...offer, business_id: businessId, is_active: true }).select().single();
  if (error) throw new Error(error.message);
  return data;
}
export async function deactivateOffer(offerId: string) {
  const { s } = await requireUser();
  const { error } = await s.from('offers').update({ is_active: false }).eq('id', offerId);
  if (error) throw new Error(error.message);
}
/** Solicita verificación: crea un reclamo de propiedad en revisión (business_claims). */
export async function requestVerification(businessId: string) {
  const { s, user } = await requireUser();
  const { data, error } = await s.from('business_claims').insert({ business_id: businessId, user_id: user.id, status: 'pending' }).select().single();
  if (error) throw new Error(error.message.includes('duplicate') ? 'Ya tienes una solicitud de verificación pendiente para este negocio.' : error.message);
  return data;
}
/** Estadísticas reales desde la DB: conteos, nunca números inventados. */
export async function fetchOwnerStats(businessId: string): Promise<OwnerStats> {
  const { s } = await requireUser();
  const [biz, fav, offers, products] = await Promise.all([
    s.from('businesses').select('average_rating, review_count').eq('id', businessId).single(),
    s.from('favorites').select('id', { count: 'exact', head: true }).eq('business_id', businessId),
    s.from('offers').select('id', { count: 'exact', head: true }).eq('business_id', businessId).eq('is_active', true).gt('ends_at', new Date().toISOString()),
    s.from('products_services').select('id', { count: 'exact', head: true }).eq('business_id', businessId),
  ]);
  if (biz.error) throw new Error(biz.error.message);
  return {
    business_id: businessId,
    review_count: biz.data?.review_count ?? 0,
    average_rating: Number(biz.data?.average_rating ?? 0),
    favorites_count: fav.count ?? 0,
    active_offers_count: offers.count ?? 0,
    products_count: products.count ?? 0,
  };
}
/** Respuesta del propietario a una reseña (tabla review_replies, migración 002). */
export async function replyToReview(reviewId: string, reply: string) {
  if (!reply.trim()) throw new Error('Escribe la respuesta.');
  if (reply.trim().length > 1000) throw new Error('La respuesta no puede pasar de 1000 caracteres.');
  const { s, user } = await requireUser();
  const { data, error } = await s.from('review_replies').insert({ review_id: reviewId, owner_id: user.id, reply: reply.trim() }).select().single();
  if (error) throw new Error(error.message);
  return data;
}
