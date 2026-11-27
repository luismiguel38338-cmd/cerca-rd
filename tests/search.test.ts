import { haversineKm, formatDistance, isOpenNow } from '../lib/geo';
import { searchBusinesses, activeOffers } from '../services/search';
import { CATEGORIES } from '../constants/categories';
const sample: any[] = [
  { id: '1', category_id: '1', name: 'Colmado Don Ramón', description: 'Víveres', city: 'Santiago', municipality: 'Santiago', sector: 'Los Pepines', latitude: 19.45, longitude: -70.70, is_active: true, average_rating: 4.5, review_count: 20, is_featured: true },
  { id: '2', category_id: '4', name: 'Farmacia La Salud', description: 'Medicinas', city: 'Santiago', municipality: 'Santiago', sector: 'Centro', latitude: 19.46, longitude: -70.69, is_active: true, average_rating: 5, review_count: 5, is_featured: false },
  { id: '3', category_id: '1', name: 'Restaurante Cerrado', description: 'x', city: 'La Vega', municipality: 'La Vega', sector: '', latitude: null, longitude: null, is_active: false, average_rating: 1, review_count: 0, is_featured: false },
];
describe('geo', () => {
  test('Santiago -> Puerto Plata ~36 km', () => { const d = haversineKm(19.45, -70.70, 19.78, -70.69); expect(d).toBeGreaterThan(30); expect(d).toBeLessThan(45); });
  test('misma ubicación = 0', () => { expect(haversineKm(19.45, -70.7, 19.45, -70.7)).toBeCloseTo(0, 6); });
  test('formatDistance', () => { expect(formatDistance(0.4)).toBe('400 m'); expect(formatDistance(2.5)).toBe('2.5 km'); expect(formatDistance(null)).toBe('Distancia no disponible'); });
  test('isOpenNow', () => {
    const d = new Date('2026-11-27T12:00:00'); // viernes
    const hours = [{ day_of_week: 5, open_time: '08:00', close_time: '20:00', is_closed: false }];
    expect(isOpenNow(hours, d)).toBe(true);
    expect(isOpenNow([{ day_of_week: 5, open_time: '08:00', close_time: '10:00', is_closed: false }], d)).toBe(false);
  });
});
describe('search', () => {
  test('busca por nombre', () => { expect(searchBusinesses(sample, { query: 'colmado' }).map(b=>b.id)).toEqual(['1']); });
  test('busca por ciudad', () => { expect(searchBusinesses(sample, { query: 'santiago' }).length).toBe(2); });
  test('excluye inactivos', () => { expect(searchBusinesses(sample, {}).length).toBe(2); });
  test('mejor valorados primero', () => { expect(searchBusinesses(sample, { filter: 'top_rated' })[0].id).toBe('2'); });
  test('18 categorías reales', () => { expect(CATEGORIES.length).toBe(18); expect(CATEGORIES[0].name).toBe('Restaurantes'); });
  test('ofertas vencidas se ocultan', () => {
    const offers = [{ ends_at: '2020-01-01T00:00:00Z', is_active: true }, { ends_at: '2030-01-01T00:00:00Z', is_active: true }];
    expect(activeOffers(offers as any, new Date('2026-11-27')).length).toBe(1);
  });
});
