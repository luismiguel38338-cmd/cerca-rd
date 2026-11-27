import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '../../constants/theme';
import { isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { signOut, updateProfile } from '../../features/auth/auth';
import { EmptyState } from '../../components/EmptyState';
export default function ProfileScreen() {
  const { isLoggedIn, profile, loading, refresh } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  if (!isSupabaseConfigured) {
    return (<View style={styles.c}><Text style={styles.t}>👤 Perfil</Text><EmptyState title="Autenticación no configurada todavía" message="Crea el proyecto Supabase y pon las claves en .env. Sin eso, no hay registro ni inicio de sesión reales." /></View>);
  }
  if (loading) return (<View style={styles.c}><ActivityIndicator color={COLORS.blue} /></View>);
  if (!isLoggedIn) {
    return (
      <View style={styles.c}>
        <Text style={styles.t}>👤 Perfil</Text>
        <EmptyState title="No has iniciado sesión" message="Crea una cuenta o inicia sesión para guardar favoritos, dejar reseñas y registrar tu negocio." />
        <TouchableOpacity style={styles.btn} onPress={() => router.push('/auth')}><Text style={styles.btnText}>Iniciar sesión / Crear cuenta</Text></TouchableOpacity>
      </View>
    );
  }
  const save = async () => {
    setBusy(true); setErr(null); setMsg(null);
    try { await updateProfile({ full_name: name.trim() || undefined, phone: phone.trim() || undefined }); setMsg('Perfil actualizado.'); await refresh(); }
    catch (e) { setErr(e instanceof Error ? e.message : 'No se pudo actualizar.'); }
    finally { setBusy(false); }
  };
  return (
    <View style={styles.c}>
      <Text style={styles.t}>👤 {profile?.full_name ?? 'Mi perfil'}</Text>
      <Text style={styles.x}>Correo: {profile?.email}{'\n'}Plan: {profile?.plan ?? 'free'} · Rol: {profile?.role ?? 'user'}</Text>
      <Text style={styles.label}>Nombre completo</Text>
      <TextInput style={styles.input} placeholder={profile?.full_name ?? 'Tu nombre'} placeholderTextColor={COLORS.textSecondary} value={name} onChangeText={setName} />
      <Text style={styles.label}>Teléfono</Text>
      <TextInput style={styles.input} placeholder={profile?.phone ?? '809-000-0000'} placeholderTextColor={COLORS.textSecondary} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      {err ? <Text style={styles.err}>{err}</Text> : null}
      {msg ? <Text style={styles.ok}>{msg}</Text> : null}
      <TouchableOpacity style={styles.btn} disabled={busy} onPress={save}><Text style={styles.btnText}>{busy ? 'Guardando…' : 'Guardar cambios'}</Text></TouchableOpacity>
      <TouchableOpacity style={styles.btn} onPress={() => router.push('/owner')}><Text style={styles.btnText}>🏪 Mis negocios (panel de propietario)</Text></TouchableOpacity>
      <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={async () => { await signOut(); await refresh(); }}><Text style={styles.btnText}>Cerrar sesión</Text></TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  c: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  t: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginBottom: 12 },
  x: { color: COLORS.textSecondary, lineHeight: 20, marginBottom: 16 },
  label: { color: COLORS.white, fontWeight: '700', marginTop: 8, marginBottom: 6 },
  input: { backgroundColor: COLORS.surface, color: COLORS.white, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: COLORS.border },
  btn: { backgroundColor: COLORS.blue, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 12 },
  btnGhost: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  btnText: { color: '#06263A', fontWeight: '800', fontSize: 15 },
  err: { color: COLORS.danger, marginTop: 8 },
  ok: { color: COLORS.green, marginTop: 8 },
});
