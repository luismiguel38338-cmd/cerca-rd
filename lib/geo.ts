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
export function isOpenNow(hours: { day_of_week: number; open_time: string | null; close_time: string | null; is_closed: boolean }[], now = new Date()): boolean {
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const toMins = (t: string | null): number | null => {
    if (!t) return null;
    const [h, m] = t.split(':').map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
    return h * 60 + m;
  };
  // Horario de hoy
  const today = hours.find((h) => h.day_of_week === day && !h.is_closed);
  if (today) {
    const o = toMins(today.open_time);
    const c = toMins(today.close_time);
    if (o != null && c != null) {
      if (c > o) return mins >= o && mins <= c; // horario normal
      return mins >= o || mins <= c; // cierra pasada la medianoche
    }
  }
  // Si es de madrugada, puede seguir abierto el horario de ayer (cierre tras medianoche)
  const prev = hours.find((h) => h.day_of_week === (day + 6) % 7 && !h.is_closed);
  if (prev) {
    const o = toMins(prev.open_time);
    const c = toMins(prev.close_time);
    if (o != null && c != null && c <= o) return mins <= c;
  }
  return false;
}
