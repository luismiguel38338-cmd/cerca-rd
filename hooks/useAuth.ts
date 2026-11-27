import { useEffect, useState, useCallback } from 'react';
import { getCurrentUser, getCurrentProfile, onAuthChange } from '../features/auth/auth';
import type { Profile } from '../types';
/** Sesión real de Supabase Auth. Sin DB configurada: user = null y configured = false. */
export function useAuth() {
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(async () => {
    const u = await getCurrentUser();
    setUserId(u?.id ?? null);
    setProfile(u ? ((await getCurrentProfile()) as Profile | null) : null);
    setLoading(false);
  }, []);
  useEffect(() => { refresh(); return onAuthChange(() => refresh()); }, [refresh]);
  return { userId, profile, loading, isLoggedIn: userId != null, refresh };
}
