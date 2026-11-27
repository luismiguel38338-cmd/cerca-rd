import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '../constants/theme';
import { isSupabaseConfigured } from '../lib/supabase';
import { signUp, signIn, resetPassword, signOut } from '../features/auth/auth';
import { useAuth } from '../hooks/useAuth';
export default function AuthScreen() {
  const { isLoggedIn, profile, loading, refresh } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  if (!isSupabaseConfigured) {
    return (
      <View style={styles.c}>
        <Text style={styles.t}>Mi cuenta</Text>
        <Text style={styles.x}>Para registrarte, primero configura Supabase: crea el proyecto, aplica supabase/migrations/001_cerca_rd_schema.sql y 002_etapa2_replies.sql, y pon EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY en .env. No hay cuentas simuladas.</Text>
      </View>
    );
  }
  const run = async (fn: () => Promise<unknown>, okMsg?: string) => {
    setBusy(true); setError(null); setInfo(null);
    try { await fn(); if (okMsg) setInfo(okMsg); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Ocurrió un error.'); }
    finally { setBusy(false); }
  };
  if (loading) return (<View style={styles.c}><ActivityIndicator color={COLORS.blue} /></View>);
  if (isLoggedIn) {
    return (
      <View style={styles.c}>
        <Text style={styles.t}>Hola, {profile?.full_name ?? profile?.email}</Text>
        <Text style={styles.x}>Correo: {profile?.email}{'\n'}Plan: {profile?.plan ?? 'free'} · Rol: {profile?.role ?? 'user'}</Text>
        <TouchableOpacity style={styles.btn} onPress={() => router.push('/owner')}><Text style={styles.btnText}>🏪 Panel de propietario / Registrar negocio</Text></TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={() => run(signOut, 'Sesión cerrada.')}><Text style={styles.btnText}>Cerrar sesión</Text></TouchableOpacity>
        {info ? <Text style={styles.ok}>{info}</Text> : null}
      </View>
    );
  }
  return (
    <View style={styles.c}>
      <Text style={styles.t}>{mode === 'login' ? 'Iniciar sesión' : mode === 'register' ? 'Crear cuenta' : 'Recuperar contraseña'}</Text>
      {mode === 'register' && (
        <TextInput style={styles.input} placeholder="Nombre completo" placeholderTextColor={COLORS.textSecondary} value={fullName} onChangeText={setFullName} autoCapitalize="words" />
      )}
      <TextInput style={styles.input} placeholder="Correo electrónico" placeholderTextColor={COLORS.textSecondary} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      {mode !== 'reset' && (
        <TextInput style={styles.input} placeholder="Contraseña (mín. 6 caracteres)" placeholderTextColor={COLORS.textSecondary} value={password} onChangeText={setPassword} secureTextEntry />
      )}
      {error ? <Text style={styles.err}>{error}</Text> : null}
      {info ? <Text style={styles.ok}>{info}</Text> : null}
      <TouchableOpacity
        style={styles.btn}
        disabled={busy}
        onPress={() => {
          if (mode === 'login') run(() => signIn(email, password));
          else if (mode === 'register') run(() => signUp(email, password, fullName), 'Cuenta creada. Revisa tu correo para confirmarla.');
          else run(() => resetPassword(email), 'Te enviamos un correo para restablecer tu contraseña.');
        }}
      >
        {busy ? <ActivityIndicator color="#06263A" /> : <Text style={styles.btnText}>{mode === 'login' ? 'Entrar' : mode === 'register' ? 'Crear mi cuenta' : 'Enviar correo de recuperación'}</Text>}
      </TouchableOpacity>
      <View style={styles.links}>
        <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'register' : 'login')}><Text style={styles.link}>{mode === 'login' ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => { setMode('reset'); Alert.alert('Recuperación', 'Escribe tu correo y te enviaremos el enlace para restablecer tu contraseña.'); }}><Text style={styles.link}>¿Olvidaste tu contraseña?</Text></TouchableOpacity>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  c: { flex: 1, backgroundColor: COLORS.background, padding: 16 },
  t: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginBottom: 12 },
  x: { color: COLORS.textSecondary, lineHeight: 20 },
  input: { backgroundColor: COLORS.surface, color: COLORS.white, borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  btn: { backgroundColor: COLORS.blue, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8 },
  btnGhost: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  btnText: { color: '#06263A', fontWeight: '800', fontSize: 15 },
  err: { color: COLORS.danger, marginBottom: 8 },
  ok: { color: COLORS.green, marginTop: 8 },
  links: { marginTop: 16, gap: 10 },
  link: { color: COLORS.blue, fontSize: 14 },
});
