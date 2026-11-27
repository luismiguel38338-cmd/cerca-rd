import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
import { isSupabaseConfigured } from '../lib/supabase';
export default function AuthScreen() {
  return (<View style={styles.c}><Text style={styles.t}>Mi cuenta</Text><Text style={styles.x}>{isSupabaseConfigured ? 'Registro e inicio de sesión con Supabase Auth.' : 'Para registrarte, primero configura Supabase (ver docs/VARIABLES-ENTORNO.md). No hay cuentas simuladas.'}</Text></View>);
}
const styles = StyleSheet.create({ c: { flex: 1, backgroundColor: COLORS.background, padding: 16 }, t: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginBottom: 12 }, x: { color: COLORS.textSecondary, lineHeight: 20 } });
