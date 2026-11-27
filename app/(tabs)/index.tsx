import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';
import { COLORS, SLOGAN } from '../../constants/theme';
import { SearchBar } from '../../components/SearchBar';
import { CategoryGrid } from '../../components/CategoryGrid';
import { EmptyState } from '../../components/EmptyState';
import { useBusinesses } from '../../hooks/useBusinesses';
import { useLocation } from '../../hooks/useLocation';
import { searchBusinesses } from '../../services/search';
import { CATEGORIES } from '../../constants/categories';
import type { SearchFilter } from '../../types';
const FILTERS: { key: SearchFilter; label: string }[] = [
  { key: 'closest', label: 'Más cercanos' }, { key: 'top_rated', label: 'Mejor valorados' },
  { key: 'open_now', label: 'Abiertos ahora' }, { key: 'popular', label: 'Más populares' }, { key: 'offers', label: 'Con ofertas' },
];
export default function HomeScreen() {
  const [query, setQuery] = useState('');
  const [categorySlug, setCategorySlug] = useState<string | undefined>();
  const [filter, setFilter] = useState<SearchFilter>('closest');
  const { businesses, configured, loading } = useBusinesses();
  const { location, permission } = useLocation();
  const results = useMemo(() => {
    const cat = CATEGORIES.find((c) => c.slug === categorySlug);
    return searchBusinesses(businesses, { query, categorySlug: cat?.id, filter, lat: location?.lat, lng: location?.lng });
  }, [businesses, query, categorySlug, filter, location]);
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.logo}>CERCA <Text style={styles.logoBlue}>RD</Text></Text>
      <Text style={styles.slogan}>{SLOGAN}</Text>
      <SearchBar value={query} onChange={setQuery} />
      <Text style={styles.section}>📍 {location ? `Tu ubicación: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : permission === 'denied' ? 'Ubicación no permitida — activa el permiso para ver negocios cercanos.' : 'Buscando tu ubicación…'}</Text>
      <Link href="/map" asChild><TouchableOpacity style={styles.mapBtn}><Text style={styles.mapBtnText}>🗺️ Abrir mapa</Text></TouchableOpacity></Link>
      <Text style={styles.section}>Categorías</Text>
      <CategoryGrid onSelect={(slug) => setCategorySlug(slug === categorySlug ? undefined : slug)} />
      <Text style={styles.section}>Filtros</Text>
      <View style={styles.filters}>{FILTERS.map((f) => (<TouchableOpacity key={f.key} style={[styles.filter, filter === f.key && styles.filterActive]} onPress={() => setFilter(f.key)}><Text style={styles.filterText}>{f.label}</Text></TouchableOpacity>))}</View>
      <Text style={styles.section}>Negocios cercanos</Text>
      {loading ? <Text style={styles.loading}>Cargando…</Text> : !configured ? (
        <EmptyState title="Base de datos no configurada todavía" message="Crea tu proyecto Supabase, aplica la migración supabase/migrations/001_cerca_rd_schema.sql y pon EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY en .env. Hasta entonces no se muestran negocios: no inventamos establecimientos." />
      ) : results.length === 0 ? (
        <EmptyState title="Aún no hay negocios registrados" message="Sé el primero: registra tu negocio y aparecerá aquí tras la revisión. No hay negocios inventados ni reseñas falsas." />
      ) : (<Text style={styles.loading}>{results.length} negocios encontrados.</Text>)}
      <Link href="/auth" asChild><TouchableOpacity style={styles.mapBtn}><Text style={styles.mapBtnText}>👤 Mi cuenta / Registrar negocio</Text></TouchableOpacity></Link>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 40 },
  logo: { color: COLORS.white, fontSize: 32, fontWeight: '900', letterSpacing: 1 },
  logoBlue: { color: COLORS.blue },
  slogan: { color: COLORS.textSecondary, fontSize: 14, marginBottom: 14 },
  section: { color: COLORS.white, fontWeight: '700', fontSize: 16, marginTop: 18, marginBottom: 6 },
  mapBtn: { backgroundColor: COLORS.blue, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 12 },
  mapBtnText: { color: '#06263A', fontWeight: '800', fontSize: 15 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filter: { backgroundColor: COLORS.surface, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: COLORS.border },
  filterActive: { borderColor: COLORS.blue, backgroundColor: COLORS.surfaceLight },
  filterText: { color: COLORS.white, fontSize: 13 },
  loading: { color: COLORS.textSecondary, marginTop: 8 },
});
