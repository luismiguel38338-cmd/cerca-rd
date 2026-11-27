import { getSupabase } from '../../lib/supabase';
// Registro de negocio por el propietario. Queda en revisión (is_verified=false) hasta que un admin lo verifique.
export async function registerBusiness(input: { name: string; category_id: string; address?: string; city?: string; phone?: string; latitude?: number; longitude?: number }) {
  const s = getSupabase(); if (!s) throw new Error('Supabase no configurado todavía.');
  const { data: { user } } = await s.auth.getUser();
  if (!user) throw new Error('Debes iniciar sesión para registrar un negocio.');
  return s.from('businesses').insert({ ...input, owner_id: user.id, is_verified: false, is_active: true }).select().single();
}
