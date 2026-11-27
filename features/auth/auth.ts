import { getSupabase, isSupabaseConfigured } from '../../lib/supabase';
import { isValidEmail, isValidPassword } from '../../lib/validation';
// Auth real con Supabase Auth. Sin DB configurada, devuelve error claro, no sesión simulada.
// Los mensajes de error de Supabase se traducen a español claro para el usuario.
function translateAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Correo o contraseña incorrectos.';
  if (m.includes('user already registered') || m.includes('already registered')) return 'Ya existe una cuenta con ese correo. Inicia sesión.';
  if (m.includes('password should be at least')) return 'La contraseña debe tener al menos 6 caracteres.';
  if (m.includes('invalid email')) return 'El correo no es válido.';
  if (m.includes('email not confirmed')) return 'Confirma tu correo antes de iniciar sesión. Revisa tu bandeja de entrada.';
  if (m.includes('too many requests') || m.includes('rate limit')) return 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.';
  return message;
}
export async function signUp(email: string, password: string, fullName: string) {
  if (!isValidEmail(email)) throw new Error('El correo no es válido.');
  if (!isValidPassword(password)) throw new Error('La contraseña debe tener al menos 6 caracteres.');
  if (!fullName.trim()) throw new Error('Escribe tu nombre completo.');
  const s = getSupabase(); if (!s) throw new Error('Supabase no configurado todavía.');
  const { data, error } = await s.auth.signUp({ email: email.trim(), password, options: { data: { full_name: fullName.trim() } } });
  if (error) throw new Error(translateAuthError(error.message));
  // El perfil se crea por trigger (handle_new_user) o aquí si el trigger no existe aún.
  if (data.user) {
    await s.from('profiles').upsert({ id: data.user.id, email: email.trim(), full_name: fullName.trim(), role: 'user', plan: 'free' }).select();
  }
  return data;
}
export async function signIn(email: string, password: string) {
  if (!isValidEmail(email)) throw new Error('El correo no es válido.');
  if (!password) throw new Error('Escribe tu contraseña.');
  const s = getSupabase(); if (!s) throw new Error('Supabase no configurado todavía.');
  const { data, error } = await s.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new Error(translateAuthError(error.message));
  return data;
}
export async function signOut() {
  const s = getSupabase(); if (!s) return;
  await s.auth.signOut();
}
export async function resetPassword(email: string) {
  if (!isValidEmail(email)) throw new Error('El correo no es válido.');
  const s = getSupabase(); if (!s) throw new Error('Supabase no configurado todavía.');
  const { error } = await s.auth.resetPasswordForEmail(email.trim());
  if (error) throw new Error(translateAuthError(error.message));
}
export async function getCurrentUser() {
  const s = getSupabase(); if (!s) return null;
  const { data } = await s.auth.getUser();
  return data.user ?? null;
}
export async function getCurrentProfile() {
  const s = getSupabase(); if (!s) return null;
  const { data: { user } } = await s.auth.getUser();
  if (!user) return null;
  const { data } = await s.from('profiles').select('*').eq('id', user.id).single();
  return data ?? null;
}
export async function updateProfile(input: { full_name?: string; phone?: string }) {
  const s = getSupabase(); if (!s) throw new Error('Supabase no configurado todavía.');
  const { data: { user } } = await s.auth.getUser();
  if (!user) throw new Error('Debes iniciar sesión.');
  const { data, error } = await s.from('profiles').update({ ...input, updated_at: new Date().toISOString() }).eq('id', user.id).select().single();
  if (error) throw new Error(error.message);
  return data;
}
export function onAuthChange(cb: (userId: string | null) => void) {
  const s = getSupabase();
  if (!s) { cb(null); return () => undefined; }
  const { data } = s.auth.onAuthStateChange((_e, session) => cb(session?.user?.id ?? null));
  return () => data.subscription.unsubscribe();
}
export { isSupabaseConfigured };
