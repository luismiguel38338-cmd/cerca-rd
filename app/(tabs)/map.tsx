import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '../../constants/theme';
import { useLocation } from '../../hooks/useLocation';
import { useBusinesses } from '../../hooks/useBusinesses';
import { EmptyState } from '../../components/EmptyState';
import { BusinessCard } from '../../components/BusinessCard';
import { formatDistance } from '../../lib/geo';
// Mapa: el mapa nativo MapLibre se monta en el build de Expo (Etapa 3, npx expo run:android).
// Mientras tanto, esta pantalla muestra los negocios reales con coordenadas y abre
// la navegación externa (Google Maps). Sin DB no hay marcadores inventados.
export default function MapScreen() {
  const { location, permission } = useLocation();
  const { businesses, configured, loading } = useBusinesses();
  const withCoords = businesses.filter((b) => b.latitude != null && b.longitude != null);
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={styles.title}>🗺️ Mapa — CERCA RD</Text>
      <Text style={styles.text}>{location ? `Tu ubicación: ${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}` : permission === 'denied' ? 'Permiso de ubicación denegado.' : 'Buscando tu ubicación…'}</Text>
      {loading ? <ActivityIndicator color={COLORS.blue} /> : !configured ? (
        <EmptyState title="Base de datos no configurada todavía" message="Los marcadores aparecen solo con negocios registrados y verificados en Supabase. Sin base de datos configurada no se inventan ubicaciones." />
      ) : withCoords.length === 0 ? (
        <EmptyState title="Aún no hay negocios con ubicación" message="Cuando los propietarios registren negocios con coordenadas, aparecerán aquí y en el mapa." />
      ) : (
        <>
          <Text style={styles.text}>{withCoords.length} negocios con ubicación en el mapa.</Text>
          {withCoords.map((b) => (
            <View key={b.id}>
              <BusinessCard business={b} onPress={() => router.push(`/business/${b.id}`)} />
              <TouchableOpacity style={styles.navBtn} onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${b.latitude},${b.longitude}`)}>
                <Text style={styles.navText}>🧭 Cómo llegar a {b.name}{b.distance_km != null ? ` (${formatDistance(b.distance_km)})` : ''}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  title: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginBottom: 8 },
  text: { color: COLORS.textSecondary, marginBottom: 12, lineHeight: 19 },
  navBtn: { backgroundColor: COLORS.surface, borderRadius: 10, padding: 10, marginBottom: 12, marginTop: -6, borderWidth: 1, borderColor: COLORS.border },
  navText: { color: COLORS.blue, fontWeight: '700', fontSize: 13 },
});
