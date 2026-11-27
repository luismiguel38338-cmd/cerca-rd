import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS } from '../constants/theme';
import { Stars } from './StarRating';
import type { Review } from '../types';
export function ReviewCard({ review, onReport }: { review: Review; onReport: (review: Review) => void }) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Stars rating={review.rating} />
        <Text style={styles.date}>{new Date(review.created_at).toLocaleDateString('es-DO')}</Text>
      </View>
      {review.comment ? <Text style={styles.comment}>{review.comment}</Text> : null}
      {(review.replies ?? []).map((r) => (
        <View key={r.id} style={styles.reply}>
          <Text style={styles.replyTitle}>Respuesta del negocio</Text>
          <Text style={styles.replyText}>{r.reply}</Text>
        </View>
      ))}
      <TouchableOpacity onPress={() => onReport(review)}>
        <Text style={styles.report}>Denunciar este comentario</Text>
      </TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { color: COLORS.textSecondary, fontSize: 12 },
  comment: { color: COLORS.white, marginTop: 8, lineHeight: 20 },
  reply: { backgroundColor: COLORS.surfaceLight, borderRadius: 12, padding: 10, marginTop: 10 },
  replyTitle: { color: COLORS.blue, fontWeight: '700', fontSize: 12 },
  replyText: { color: COLORS.white, marginTop: 4, lineHeight: 19 },
  report: { color: COLORS.textSecondary, fontSize: 12, marginTop: 10, textDecorationLine: 'underline' },
});
