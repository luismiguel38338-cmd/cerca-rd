import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Linking, Share, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { COLORS } from '../../constants/theme';
import { DAY_NAMES } from '../../types';
import { fetchBusinessById, submitReview, reportReview, toggleFavorite, isFavorite } from '../../services/businesses';
import { isOpenNow, formatDistance } from '../../lib/geo';
import { isOfferActive } from '../../lib/validation';
import { useAuth } from '../../hooks/useAuth';
import { EmptyState } from '../../components/EmptyState';
import { Stars, StarInput } from '../../components/StarRating';
import { ReviewCard } from '../../components/ReviewCard';
import { OfferCard } from '../../components/OfferCard';
import type { BusinessDetail } from '../../services/businesses';
export default function BusinessScreen() {
  const { id } = useLocalSearchParams();
  const businessId = String(id);
  const { isLoggedIn } = useAuth();
  const [detail, setDetail] = useState<BusinessDetail | null>(null);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fav, setFav] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const load = useCallback(async () => {
    setLoading(true);
    const r = await fetchBusinessById(businessId);
    setConfigured(r.configured); setDetail(r.detail); setError(r.error ?? null); setLoading(false);
    if (r.detail) setFav(await isFavorite(businessId));
  }, [businessId]);
  useEffect(() => { load(); }, [load]);
  if (loading) return (<View style={styles.c}><ActivityIndicator color={COLORS.blue} /></View>);
  if (!configured) return (<View style={styles.c}><EmptyState title="Base de datos no configurada todavía" message="Configura Supabase para ver el perfil de este negocio." /></View>);
  if (!detail) return (<View style={styles.c}><EmptyState title="Negocio no encontrado" message={error ?? 'Este negocio no existe o no está activo.'} /></View>);
  const b = detail.business;
  const open = isOpenNow(detail.hours);
  const phone = (b.phone ?? '').replace(/\D/g, '');
  const wa = (b.whatsapp ?? b.phone ?? '').replace(/\D/g, '');
  const doFav = async () => {
    if (!isLoggedIn) { Alert.alert('Inicia sesión', 'Debes iniciar sesión para guardar favoritos.'); router.push('/auth'); return; }
    try { setFav(await toggleFavorite(businessId)); } catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo guardar.'); }
  };
  const sendReview = async () => {
    if (!isLoggedIn) { Alert.alert('Inicia sesión', 'Debes iniciar sesión para dejar una reseña.'); router.push('/auth'); return; }
    setBusy(true); setMsg(null);
    try { await submitReview(businessId, rating, comment); setMsg('Gracias, tu reseña quedó guardada.'); setRating(0); setComment(''); await load(); }
    catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo guardar la reseña.'); }
    finally { setBusy(false); }
  };
  const doReport = (reviewId: string) => {
    // Alert.prompt no existe en Android: se ofrecen motivos predefinidos.
    Alert.alert('Denunciar reseña', '¿Por qué denuncias este comentario?', [
      { text: 'Spam o publicidad', onPress: () => sendReport(reviewId, 'Spam o publicidad') },
      { text: 'Contenido ofensivo', onPress: () => sendReport(reviewId, 'Contenido ofensivo') },
      { text: 'Información falsa', onPress: () => sendReport(reviewId, 'Información falsa') },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };
  const sendReport = async (reviewId: string, reason: string) => {
    try { await reportReview(reviewId, businessId, reason); Alert.alert('Denuncia enviada', 'Moderación la revisará.'); }
    catch (e) { Alert.alert('Error', e instanceof Error ? e.message : 'No se pudo enviar la denuncia.'); }
  };
  return (
    <ScrollView style={styles.c} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={styles.head}>
        <View style={styles.logo}><Text style={styles.logoText}>{b.name.slice(0, 2).toUpperCase()}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{b.name}</Text>
          <Stars rating={b.average_rating} />
          <Text style={styles.meta}>{b.review_count} reseñas · {b.is_verified ? '✓ Verificado' : 'En revisión'}</Text>
        </View>
        <TouchableOpacity onPress={doFav}><Text style={styles.fav}>{fav ? '❤️' : '🤍'}</Text></TouchableOpacity>
      </View>
      <Text style={[styles.open, open && styles.openYes]}>{open ? '● Abierto ahora' : '● Cerrado ahora'}</Text>
      {b.description ? <Text style={styles.desc}>{b.description}</Text> : null}
      <Text style={styles.meta}>📍 {[b.address, b.sector, b.city, b.municipality].filter(Boolean).join(', ') || 'Dirección por confirmar'}{b.distance_km != null ? ` · ${formatDistance(b.distance_km)}` : ''}</Text>
      <View style={styles.actions}>
        {phone ? <TouchableOpacity style={styles.action} onPress={() => Linking.openURL(`tel:${phone}`)}><Text style={styles.actionText}>📞 Llamar</Text></TouchableOpacity> : null}
        {wa ? <TouchableOpacity style={styles.action} onPress={() => Linking.openURL(`https://wa.me/1${wa.slice(-10)}`)}><Text style={styles.actionText}>💬 WhatsApp</Text></TouchableOpacity> : null}
        {b.latitude != null && b.longitude != null ? <TouchableOpacity style={styles.action} onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${b.latitude},${b.longitude}`)}><Text style={styles.actionText}>🧭 Indicaciones</Text></TouchableOpacity> : null}
        <TouchableOpacity style={styles.action} onPress={() => Share.share({ message: `${b.name} — CERCA RD: ${b.address ?? ''} ${b.city ?? ''}` })}><Text style={styles.actionText}>↗ Compartir</Text></TouchableOpacity>
      </View>
      <Text style={styles.section}>Horarios</Text>
      {detail.hours.length === 0 ? <Text style={styles.meta}>Horarios no publicados todavía.</Text> : detail.hours.map((h) => (
        <Text key={h.day_of_week} style={styles.meta}>{DAY_NAMES[h.day_of_week]}: {h.is_closed ? 'Cerrado' : `${h.open_time ?? ''} – ${h.close_time ?? ''}`}</Text>
      ))}
      <Text style={styles.section}>Productos y servicios</Text>
      {detail.products.length === 0 ? <Text style={styles.meta}>Aún no hay productos publicados.</Text> : detail.products.map((p) => (
        <Text key={p.id} style={styles.meta}>• {p.name}{p.price != null ? ` — RD$${Number(p.price).toFixed(2)}` : ''}</Text>
      ))}
      <Text style={styles.section}>Ofertas vigentes</Text>
      {detail.offers.filter((o) => isOfferActive(o)).length === 0 ? <Text style={styles.meta}>No hay ofertas vigentes ahora.</Text> : detail.offers.filter((o) => isOfferActive(o)).map((o) => <OfferCard key={o.id} offer={o} />)}
      <Text style={styles.section}>Reseñas ({detail.reviews.length})</Text>
      {detail.reviews.length === 0 ? <Text style={styles.meta}>Aún no hay reseñas. Sé la primera persona en opinar.</Text> : detail.reviews.map((r) => <ReviewCard key={r.id} review={r} onReport={(rev) => doReport(rev.id)} />)}
      <Text style={styles.section}>Deja tu reseña</Text>
      <StarInput value={rating} onChange={setRating} />
      <TextInput style={styles.input} placeholder="Cuéntanos cómo te fue (opcional)" placeholderTextColor={COLORS.textSecondary} value={comment} onChangeText={setComment} multiline numberOfLines={3} />
      {msg ? <Text style={styles.ok}>{msg}</Text> : null}
      <TouchableOpacity style={styles.btn} disabled={busy || rating === 0} onPress={sendReview}><Text style={styles.btnText}>{busy ? 'Guardando…' : 'Publicar reseña'}</Text></TouchableOpacity>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  c: { flex: 1, backgroundColor: COLORS.background },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 56, height: 56, borderRadius: 14, backgroundColor: COLORS.surfaceLight, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: COLORS.blue, fontWeight: '800', fontSize: 18 },
  name: { color: COLORS.white, fontWeight: '800', fontSize: 20 },
  meta: { color: COLORS.textSecondary, fontSize: 13, marginTop: 3, lineHeight: 19 },
  fav: { fontSize: 26 },
  open: { color: COLORS.danger, fontWeight: '700', marginTop: 12 },
  openYes: { color: COLORS.green },
  desc: { color: COLORS.white, marginTop: 10, lineHeight: 21 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  action: { backgroundColor: COLORS.surface, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14, borderWidth: 1, borderColor: COLORS.border },
  actionText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  section: { color: COLORS.white, fontWeight: '800', fontSize: 17, marginTop: 22, marginBottom: 8 },
  input: { backgroundColor: COLORS.surface, color: COLORS.white, borderRadius: 12, padding: 14, marginTop: 10, borderWidth: 1, borderColor: COLORS.border, minHeight: 70, textAlignVertical: 'top' },
  btn: { backgroundColor: COLORS.blue, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 12 },
  btnText: { color: '#06263A', fontWeight: '800', fontSize: 15 },
  ok: { color: COLORS.green, marginTop: 8 },
});
