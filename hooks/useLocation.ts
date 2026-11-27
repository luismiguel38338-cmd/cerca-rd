import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
export function useLocation() {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [permission, setPermission] = useState<'granted' | 'denied' | 'pending'>('pending');
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { setPermission('denied'); setError('Permiso de ubicación denegado. Actívalo en Ajustes para ver negocios cercanos.'); return; }
      setPermission('granted');
      const pos = await Location.getCurrentPositionAsync({});
      setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    })().catch((e) => setError(String(e?.message ?? e)));
  }, []);
  return { location, permission, error };
}
