import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
export function EmptyState({ title, message }: { title: string; message: string }) {
  return (<View style={styles.box}><Text style={styles.title}>{title}</Text><Text style={styles.msg}>{message}</Text></View>);
}
const styles = StyleSheet.create({
  box: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  title: { color: COLORS.white, fontWeight: '700', fontSize: 16 },
  msg: { color: COLORS.textSecondary, fontSize: 14, textAlign: 'center', marginTop: 8, lineHeight: 20 },
});
