import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';
import { isSupabaseConfigured } from '../../lib/supabase';
export default function ProfileScreen() {
  return (<View style={styles.c}><Text style={styles.t}>👤 Perfil</Text><Text style={styles.x}>{isSupabaseConfigured ? 'Sesión con Supabase Auth (configurada).' : 'Autenticación no configurada todavía: crea el proyecto Supabase y pon las claves en .env. Sin eso, no hay registro ni inicio de sesión reales.'}</Text></View>);
}
const styles = StyleSheet.create({ c: { flex: 1, backgroundColor: COLORS.background, padding: 16 }, t: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginBottom: 12 }, x: { color: COLORS.textSecondary, lineHeight: 20 } });
