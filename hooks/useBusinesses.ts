import { useEffect, useState } from 'react';
import { fetchBusinesses } from '../services/businesses';
import type { Business } from '../types';
export function useBusinesses() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [configured, setConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    fetchBusinesses().then((r) => { setBusinesses(r.businesses); setConfigured(r.configured); setError(r.error ?? null); setLoading(false); });
  }, []);
  return { businesses, configured, loading, error };
}
