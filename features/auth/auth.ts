import { getSupabase } from '../../lib/supabase';
// Auth real con Supabase Auth. Sin DB configurada, devuelve error claro, no sesión simulada.
export async function signUp(email: string, password: string) {
  const s = getSupabase(); if (!s) throw new Error('Supabase no configurado todavía.');
  return s.auth.signUp({ email, password });
}
export async function signIn(email: string, password: string) {
  const s = getSupabase(); if (!s) throw new Error('Supabase no configurado todavía.');
  return s.auth.signInWithPassword({ email, password });
}
export async function signOut() {
  const s = getSupabase(); if (!s) return;
  await s.auth.signOut();
}
export async function resetPassword(email: string) {
  const s = getSupabase(); if (!s) throw new Error('Supabase no configurado todavía.');
  return s.auth.resetPasswordForEmail(email);
}
