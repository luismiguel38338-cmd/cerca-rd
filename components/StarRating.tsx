import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/theme';
export function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  const full = Math.round(rating);
  return (
    <Text style={{ color: COLORS.warning, fontSize: size }}>
      {[1, 2, 3, 4, 5].map((i) => (i <= full ? '★' : '☆')).join('')} <Text style={{ color: COLORS.textSecondary }}>{rating.toFixed(1)}</Text>
    </Text>
  );
}
export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((n) => (
        <TouchableOpacity key={n} onPress={() => onChange(n)} accessibilityLabel={`${n} estrellas`}>
          <Text style={[styles.star, n <= value && styles.starOn]}>★</Text>
        </TouchableOpacity>
      ))}
      <Text style={styles.label}>{value > 0 ? `${value} de 5` : 'Toca una estrella'}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  star: { fontSize: 30, color: COLORS.border },
  starOn: { color: COLORS.warning },
  label: { color: COLORS.textSecondary, marginLeft: 8 },
});
