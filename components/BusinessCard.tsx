import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/theme';
import { formatDistance } from '../lib/geo';
import type { Business } from '../types';
export function BusinessCard({ business, onPress }: { business: Business; onPress?: () => void }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.row}>
        <View style={styles.logo}><Text style={styles.logoText}>{business.name.slice(0, 2).toUpperCase()}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{business.name}</Text>
          <Text style={styles.meta}>{[business.sector, business.city].filter(Boolean).join(' · ') || 'Dirección por confirmar'}</Text>
          <Text style={styles.meta}>⭐ {business.average_rating.toFixed(1)} ({business.review_count}){business.distance_km != null ? ` · 📍 ${formatDistance(business.distance_km)}` : ''}</Text>
        </View>
        {business.is_verified && <Text style={styles.verified}>✓ Verificado</Text>}
      </View>
    </TouchableOpacity>
  );
}
const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 48, height: 48, borderRadius: 12, backgroundColor: COLORS.surfaceLight, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: COLORS.blue, fontWeight: '800', fontSize: 16 },
  name: { color: COLORS.white, fontWeight: '700', fontSize: 16 },
  meta: { color: COLORS.textSecondary, fontSize: 13, marginTop: 2 },
  verified: { color: COLORS.green, fontSize: 12, fontWeight: '700' },
});
