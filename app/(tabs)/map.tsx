import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';
import { useLocation } from '../../hooks/useLocation';
import { EmptyState } from '../../components/EmptyState';
// Mapa MapLibre: se monta en web-preview con maplibre-gl y en móvil con @maplibre/maplibre-react-native
// cuando haya negocios reales en la DB. Sin DB no hay marcadores inventados.
export default function MapScreen() {
  const { location, permission } = useLocation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🗺️ Mapa — CERCA RD</Text>
      <Text style={styles.text}>{location ? `Tu ubicación: ${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}` : permission === 'denied' ? 'Permiso de ubicación denegado.' : 'Buscando tu ubicación…'}</Text>
      <EmptyState title="Mapa listo para negocios reales" message="Los marcadores aparecen solo con negocios registrados y verificados en Supabase. Sin base de datos configurada no se inventan ubicaciones." />
    </View>
  );
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: COLORS.background, padding: 16 }, title: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginBottom: 8 }, text: { color: COLORS.textSecondary, marginBottom: 12 } });
