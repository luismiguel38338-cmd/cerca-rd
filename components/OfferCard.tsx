import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';
import { isOfferActive } from '../lib/validation';
import type { Offer } from '../types';
/** Solo se muestran ofertas activas y no vencidas; las vencidas nunca llegan aquí (la DB las filtra). */
export function OfferCard({ offer }: { offer: Offer }) {
  const active = isOfferActive(offer);
  return (
    <View style={[styles.card, !active && styles.expired]}>
      <Text style={styles.title}>{offer.discount_percent ? `-${offer.discount_percent}% ` : ''}{offer.title}</Text>
      {offer.description ? <Text style={styles.desc}>{offer.description}</Text> : null}
      <Text style={styles.dates}>
        {new Date(offer.starts_at).toLocaleDateString('es-DO')} → {new Date(offer.ends_at).toLocaleDateString('es-DO')}
        {active ? ' · Vigente' : ' · Vencida'}
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: COLORS.green },
  expired: { borderColor: COLORS.border, opacity: 0.6 },
  title: { color: COLORS.white, fontWeight: '700', fontSize: 16 },
  desc: { color: COLORS.textSecondary, marginTop: 4, lineHeight: 19 },
  dates: { color: COLORS.green, fontSize: 12, marginTop: 8, fontWeight: '700' },
});
