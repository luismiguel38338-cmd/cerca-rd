import { useEffect, useState, useCallback } from 'react';
import { fetchBusinesses } from '../services/businesses';
import type { Business } from '../types';
const PAGE_SIZE = 10;
export function useBusinesses() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [configured, setConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const loadPage = useCallback(async (p: number) => {
    if (p === 1) setLoading(true); else setLoadingMore(true);
    const r = await fetchBusinesses(p, PAGE_SIZE);
    setConfigured(r.configured); setError(r.error ?? null);
    setBusinesses((prev) => (p === 1 ? r.businesses : [...prev, ...r.businesses]));
    setHasMore(r.hasMore); setPage(p);
    setLoading(false); setLoadingMore(false);
  }, []);
  useEffect(() => { loadPage(1); }, [loadPage]);
  const loadMore = useCallback(() => { if (hasMore && !loadingMore) loadPage(page + 1); }, [hasMore, loadingMore, page, loadPage]);
  const refresh = useCallback(() => loadPage(1), [loadPage]);
  return { businesses, configured, loading, loadingMore, error, hasMore, loadMore, refresh };
}
