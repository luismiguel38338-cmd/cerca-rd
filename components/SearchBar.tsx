import React from 'react';
import { TextInput, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
export function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (t: string) => void; placeholder?: string }) {
  return <TextInput style={styles.input} value={value} onChangeText={onChange} placeholder={placeholder ?? 'Buscar negocio, servicio, ciudad o sector…'} placeholderTextColor={COLORS.textSecondary} returnKeyType="search" />;
}
const styles = StyleSheet.create({ input: { backgroundColor: COLORS.surface, color: COLORS.white, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, borderWidth: 1, borderColor: COLORS.border } });
