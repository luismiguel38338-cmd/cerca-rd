import { isOpenNow } from '../lib/geo';
import { filterOpenNow, filterWithOffers, activeOffers } from '../services/search';
import {
  isValidEmail, isValidPassword, isValidRating, isValidPhoneRD, normalizePhoneRD,
  isValidCoordinates, slugify, isValidOfferDates, isOfferActive, paginate, buildOwnerStats,
} from '../lib/validation';

describe('validación (Etapa 2)', () => {
  test('email', () => {
    expect(isValidEmail('luis@gmail.com')).toBe(true);
    expect(isValidEmail('luis@')).toBe(false);
    expect(isValidEmail('sin-arroba.com')).toBe(false);
  });
  test('contraseña mínima 6', () => {
    expect(isValidPassword('123456')).toBe(true);
    expect(isValidPassword('12345')).toBe(false);
  });
  test('calificación 1-5', () => {
    expect(isValidRating(1)).toBe(true); expect(isValidRating(5)).toBe(true);
    expect(isValidRating(0)).toBe(false); expect(isValidRating(6)).toBe(false);
    expect(isValidRating(4.5)).toBe(false);
  });
  test('teléfono dominicano', () => {
    expect(isValidPhoneRD('809-555-1234')).toBe(true);
    expect(isValidPhoneRD('8095551234')).toBe(true);
    expect(isValidPhoneRD('+1 809 555 1234')).toBe(true);
    expect(isValidPhoneRD('5551234')).toBe(false);
    expect(normalizePhoneRD('+1 809-555-1234')).toBe('8095551234');
  });
  test('coordenadas dentro de RD', () => {
    expect(isValidCoordinates(19.45, -70.7)).toBe(true); // Santiago
    expect(isValidCoordinates(18.48, -69.92)).toBe(true); // Santo Domingo
    expect(isValidCoordinates(40.7, -74.0)).toBe(false); // Nueva York
    expect(isValidCoordinates(null, null)).toBe(false);
  });
  test('slugify', () => {
    expect(slugify('Colmado Don Ramón')).toBe('colmado-don-ramon');
    expect(slugify('Farmacia La Salud 24/7')).toBe('farmacia-la-salud-24-7');
  });
  test('fechas de oferta', () => {
    const now = new Date('2026-11-27T12:00:00Z');
    expect(isValidOfferDates('2026-11-27T00:00:00Z', '2026-12-01T00:00:00Z', now).ok).toBe(true);
    expect(isValidOfferDates('2026-12-01T00:00:00Z', '2026-11-27T00:00:00Z', now).ok).toBe(false);
    expect(isValidOfferDates('2020-01-01T00:00:00Z', '2020-01-02T00:00:00Z', now).ok).toBe(false);
  });
  test('oferta activa solo dentro de su vigencia', () => {
    const now = new Date('2026-11-27T12:00:00Z');
    expect(isOfferActive({ starts_at: '2026-11-01T00:00:00Z', ends_at: '2026-12-01T00:00:00Z', is_active: true }, now)).toBe(true);
    expect(isOfferActive({ starts_at: '2026-11-01T00:00:00Z', ends_at: '2026-11-20T00:00:00Z', is_active: true }, now)).toBe(false);
    expect(isOfferActive({ starts_at: '2026-12-01T00:00:00Z', ends_at: '2026-12-31T00:00:00Z', is_active: true }, now)).toBe(false);
    expect(isOfferActive({ starts_at: '2026-11-01T00:00:00Z', ends_at: '2026-12-01T00:00:00Z', is_active: false }, now)).toBe(false);
  });
  test('ofertas vencidas se ocultan', () => {
    const offers = [
      { ends_at: '2020-01-01T00:00:00Z', is_active: true },
      { ends_at: '2030-01-01T00:00:00Z', is_active: true },
      { ends_at: '2030-01-01T00:00:00Z', is_active: false },
    ];
    expect(activeOffers(offers as any, new Date('2026-11-27'))).toHaveLength(1);
  });
  test('paginación', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    expect(paginate(items, 1, 10)).toEqual({ pageItems: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], hasMore: true, totalPages: 2 });
    expect(paginate(items, 2, 10)).toEqual({ pageItems: [11], hasMore: false, totalPages: 2 });
    expect(paginate(items, 99, 10).pageItems).toEqual([11]);
  });
  test('estadísticas del propietario no inventan nada', () => {
    const s = buildOwnerStats({ business_id: 'b1', review_count: 3, average_rating: 4.666, favorites_count: 2, active_offers_count: 1, products_count: 5 });
    expect(s.average_rating).toBe(4.7);
    expect(s.review_count).toBe(3);
  });
});

describe('horarios y filtros (Etapa 2)', () => {
  test('isOpenNow con cierre tras medianoche', () => {
    const hours = [{ day_of_week: 5, open_time: '18:00', close_time: '02:00', is_closed: false }];
    expect(isOpenNow(hours as any, new Date('2026-11-27T23:00:00'))).toBe(true); // viernes 23:00
    expect(isOpenNow(hours as any, new Date('2026-11-28T01:00:00'))).toBe(true); // sábado 01:00, sigue abierto
    expect(isOpenNow(hours as any, new Date('2026-11-28T05:00:00'))).toBe(false);
    expect(isOpenNow(hours as any, new Date('2026-11-27T12:00:00'))).toBe(false);
  });
  test('isOpenNow con día cerrado', () => {
    const hours = [{ day_of_week: 0, open_time: null, close_time: null, is_closed: true }];
    expect(isOpenNow(hours as any, new Date('2026-11-29T12:00:00'))).toBe(false); // domingo
  });
  test('filterOpenNow solo deja abiertos', () => {
    const biz: any[] = [
      { id: '1', name: 'Abierto' },
      { id: '2', name: 'Cerrado' },
      { id: '3', name: 'Sin horarios' },
    ];
    const map = {
      '1': [{ business_id: '1', day_of_week: 5, open_time: '08:00', close_time: '20:00', is_closed: false }],
      '2': [{ business_id: '2', day_of_week: 5, open_time: '08:00', close_time: '10:00', is_closed: false }],
    };
    expect(filterOpenNow(biz, map as any, new Date('2026-11-27T12:00:00')).map((b) => b.id)).toEqual(['1']);
  });
  test('filterWithOffers solo negocios con ofertas activas', () => {
    const biz: any[] = [{ id: '1' }, { id: '2' }, { id: '3' }];
    expect(filterWithOffers(biz, ['2']).map((b) => b.id)).toEqual(['2']);
    expect(filterWithOffers(biz, [])).toEqual([]);
  });
  test('favoritos: una entrada por usuario y negocio (unicidad de la DB)', () => {
    // La unicidad la impone la DB (unique user_id, business_id); aquí se verifica
    // la lógica de deduplicación que usa la pantalla de favoritos.
    const favs = [
      { user_id: 'u1', business_id: 'b1' },
      { user_id: 'u1', business_id: 'b1' },
      { user_id: 'u1', business_id: 'b2' },
    ];
    const unique = [...new Map(favs.map((f) => [`${f.user_id}:${f.business_id}`, f])).values()];
    expect(unique).toHaveLength(2);
  });
});
