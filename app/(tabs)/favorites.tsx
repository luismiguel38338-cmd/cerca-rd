import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';
import { EmptyState } from '../../components/EmptyState';
export default function FavoritesScreen() {
  return (<View style={styles.c}><Text style={styles.t}>❤️ Favoritos</Text><EmptyState title="Aún no tienes favoritos" message="Inicia sesión y guarda negocios para verlos aquí en todos tus dispositivos." /></View>);
}
const styles = StyleSheet.create({ c: { flex: 1, backgroundColor: COLORS.background, padding: 16 }, t: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginBottom: 12 } });
