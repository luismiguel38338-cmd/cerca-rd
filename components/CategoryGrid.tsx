import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { CATEGORIES } from '../constants/categories';
import { COLORS } from '../constants/theme';
export function CategoryGrid({ onSelect }: { onSelect: (slug: string) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row}>
      {CATEGORIES.map((c) => (
        <TouchableOpacity key={c.id} style={styles.chip} onPress={() => onSelect(c.slug)}>
          <Text style={styles.icon}>{c.icon}</Text>
          <Text style={styles.label}>{c.name}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  row: { marginVertical: 8 },
  chip: { backgroundColor: COLORS.surface, borderRadius: 14, padding: 12, marginRight: 10, minWidth: 92, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  icon: { fontSize: 22 },
  label: { color: COLORS.white, fontSize: 12, marginTop: 6, textAlign: 'center' },
});
