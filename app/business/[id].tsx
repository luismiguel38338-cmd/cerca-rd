import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { COLORS } from '../../constants/theme';
export default function BusinessScreen() {
  const { id } = useLocalSearchParams();
  return (<View style={styles.c}><Text style={styles.t}>Negocio</Text><Text style={styles.x}>Perfil del negocio {String(id)} — se carga desde Supabase cuando esté configurado.</Text></View>);
}
const styles = StyleSheet.create({ c: { flex: 1, backgroundColor: COLORS.background, padding: 16 }, t: { color: COLORS.white, fontSize: 22, fontWeight: '800' }, x: { color: COLORS.textSecondary, marginTop: 8 } });
