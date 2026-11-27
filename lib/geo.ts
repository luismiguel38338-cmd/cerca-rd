// Distancia Haversine en km. Programación convencional, sin IA.
export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
export function formatDistance(km: number | null | undefined): string {
  if (km == null || !Number.isFinite(km)) return 'Distancia no disponible';
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}
export function isOpenNow(hours: { day_of_week: number; open_time: string; close_time: string; is_closed: boolean }[], now = new Date()): boolean {
  const day = now.getDay();
  const today = hours.find((h) => h.day_of_week === day && !h.is_closed);
  if (!today) return false;
  const [oh, om] = today.open_time.split(':').map(Number);
  const [ch, cm] = today.close_time.split(':').map(Number);
  const mins = now.getHours() * 60 + now.getMinutes();
  return mins >= oh * 60 + om && mins <= ch * 60 + cm;
}
