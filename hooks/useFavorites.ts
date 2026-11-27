import { useEffect, useState, useCallback } from 'react';
import { fetchFavorites } from '../services/businesses';
import type { Favorite } from '../types';
export function useFavorites() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  const refresh = useCallback(async () => {
    setLoading(true);
    try { setFavorites(await fetchFavorites()); setNeedsLogin(false); setError(null); }
    catch (e) {
      const msg = e instanceof Error ? e.message : 'Error al cargar favoritos.';
      if (msg.includes('iniciar sesión')) setNeedsLogin(true); else setError(msg);
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  // Agrupa por lista (por defecto "Favoritos").
  const lists = favorites.reduce<Record<string, Favorite[]>>((acc, f) => { (acc[f.list_name] ??= []).push(f); return acc; }, {});
  return { favorites, lists, loading, error, needsLogin, refresh };
}
