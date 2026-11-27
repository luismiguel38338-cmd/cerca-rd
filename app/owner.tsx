import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '../constants/theme';
import { DAY_NAMES } from '../types';
import { CATEGORIES } from '../constants/categories';
import { useAuth } from '../hooks/useAuth';
import { EmptyState } from '../components/EmptyState';
import {
  registerBusiness, updateBusiness, fetchMyBusinesses, saveBusinessHours,
  addProduct, removeProduct, addOffer, deactivateOffer, requestVerification,
  fetchOwnerStats, replyToReview,
} from '../features/businesses/owner';
import { fetchBusinessById } from '../services/businesses';
import { buildOwnerStats } from '../lib/validation';
import type { Business, BusinessHour, OwnerStats, Review } from '../types';

function defaultHours(): BusinessHour[] {
  return DAY_NAMES.map((_: string, i: number) => ({ business_id: '', day_of_week: i, open_time: '08:00', close_time: '18:00', is_closed: i === 0 }));
}

export default function OwnerScreen() {
  const { isLoggedIn, loading: authLoading } = useAuth();
  const [mine, setMine] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [selected, setSelected] = useState<Business | null>(null);
  const [stats, setStats] = useState<OwnerStats | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  // Formulario de registro / edición
  const [name, setName] = useState(''); const [categoryId, setCategoryId] = useState(CATEGORIES[0].id);
  const [description, setDescription] = useState(''); const [address, setAddress] = useState('');
  const [city, setCity] = useState(''); const [sector, setSector] = useState('');
  const [phone, setPhone] = useState(''); const [whatsapp, setWhatsapp] = useState('');
  const [lat, setLat] = useState(''); const [lng, setLng] = useState('');
  const [hours, setHours] = useState<BusinessHour[]>(defaultHours());
  const [productName, setProductName] = useState(''); const [productPrice, setProductPrice] = useState('');
  const [offerTitle, setOfferTitle] = useState(''); const [offerDiscount, setOfferDiscount] = useState('');
  const [offerEnds, setOfferEnds] = useState('');
  const [replyText, setReplyText] = useState(''); const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState<string | null>(null);

  const loadMine = useCallback(async () => {
    setLoading(true); setErr(null);
    try { setMine(await fetchMyBusinesses()); } catch (e) { setErr(e instanceof Error ? e.message : 'Error al cargar tus negocios.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { if (isLoggedIn) loadMine(); else setLoading(false); }, [isLoggedIn, loadMine]);

  const selectBusiness = async (b: Business) => {
    setSelected(b); setStats(null); setReviews([]);
    setName(b.name); setCategoryId(b.category_id); setDescription(b.description ?? '');
    setAddress(b.address ?? ''); setCity(b.city ?? ''); setSector(b.sector ?? '');
    setPhone(b.phone ?? ''); setWhatsapp(b.whatsapp ?? '');
    setLat(b.latitude != null ? String(b.latitude) : ''); setLng(b.longitude != null ? String(b.longitude) : '');
    try {
      const [s, d] = await Promise.all([fetchOwnerStats(b.id), fetchBusinessById(b.id)]);
      setStats(buildOwnerStats(s));
      setHours(d.detail?.hours.length ? d.detail.hours : defaultHours());
      setReviews(d.detail?.reviews ?? []);
    } catch (e) { setErr(e instanceof Error ? e.message : 'No se pudo cargar el negocio.'); }
  };
  const run = async (fn: () => Promise<unknown>, okMsg: string) => {
    setBusy(true); setErr(null); setMsg(null);
    try { await fn(); setMsg(okMsg); await loadMine(); if (selected) await selectBusiness(selected); }
    catch (e) { setErr(e instanceof Error ? e.message : 'Ocurrió un error.'); }
    finally { setBusy(false); }
  };
  if (authLoading || loading) return (<View style={styles.c}><ActivityIndicator color={COLORS.blue} /></View>);
  if (!isLoggedIn) {
    return (<View style={styles.c}><Text style={styles.t}>🏪 Panel de propietario</Text>
      <EmptyState title="Inicia sesión para gestionar tus negocios" message="Registra tu negocio, publica productos y ofertas, y responde reseñas desde aquí." />
      <TouchableOpacity style={styles.btn} onPress={() => router.push('/auth')}><Text style={styles.btnText}>Iniciar sesión</Text></TouchableOpacity></View>);
  }
  const input = {
    name: name.trim(), category_id: categoryId, description: description.trim() || undefined,
    address: address.trim() || undefined, city: city.trim() || undefined, sector: sector.trim() || undefined,
    phone: phone.trim() || undefined, whatsapp: whatsapp.trim() || undefined,
    latitude: lat ? Number(lat) : null, longitude: lng ? Number(lng) : null,
  };
  return (
    <ScrollView style={styles.c} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={styles.t}>🏪 Panel de propietario</Text>
      {err ? <Text style={styles.err}>{err}</Text> : null}
      {msg ? <Text style={styles.ok}>{msg}</Text> : null}
      <Text style={styles.section}>Mis negocios ({mine.length})</Text>
      {mine.length === 0 ? <EmptyState title="Aún no tienes negocios" message="Registra el primero con el formulario de abajo. Quedará en revisión hasta que un administrador lo verifique; no aparecerá como verificado antes." /> : mine.map((b) => (
        <TouchableOpacity key={b.id} style={[styles.card, selected?.id === b.id && styles.cardSel]} onPress={() => selectBusiness(b)}>
          <Text style={styles.cardName}>{b.name}</Text>
          <Text style={styles.meta}>{b.is_verified ? '✓ Verificado' : '⏳ En revisión'} · ⭐ {b.average_rating.toFixed(1)} ({b.review_count} reseñas)</Text>
        </TouchableOpacity>
      ))}
      {selected && stats ? (
        <View style={styles.card}>
          <Text style={styles.section}>Estadísticas reales</Text>
          <Text style={styles.meta}>⭐ Promedio: {stats.average_rating.toFixed(1)} · Reseñas: {stats.review_count}</Text>
          <Text style={styles.meta}>❤️ Favoritos: {stats.favorites_count} · Ofertas vigentes: {stats.active_offers_count} · Productos: {stats.products_count}</Text>
          <Text style={styles.meta}>Estos números salen de la base de datos, no son inventados.</Text>
          <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={() => run(() => requestVerification(selected.id), 'Solicitud de verificación enviada. Un administrador la revisará.')}><Text style={styles.btnText}>Solicitar verificación</Text></TouchableOpacity>
        </View>
      ) : null}
      <Text style={styles.section}>{selected ? 'Editar negocio' : 'Registrar un negocio'}</Text>
      <TextInput style={styles.input} placeholder="Nombre comercial *" placeholderTextColor={COLORS.textSecondary} value={name} onChangeText={setName} />
      <Text style={styles.label}>Categoría</Text>
      <View style={styles.chips}>{CATEGORIES.map((c) => (<TouchableOpacity key={c.id} style={[styles.chip, categoryId === c.id && styles.chipOn]} onPress={() => setCategoryId(c.id)}><Text style={styles.chipText}>{c.icon} {c.name}</Text></TouchableOpacity>))}</View>
      <TextInput style={styles.input} placeholder="Descripción" placeholderTextColor={COLORS.textSecondary} value={description} onChangeText={setDescription} multiline />
      <TextInput style={styles.input} placeholder="Dirección" placeholderTextColor={COLORS.textSecondary} value={address} onChangeText={setAddress} />
      <TextInput style={styles.input} placeholder="Ciudad" placeholderTextColor={COLORS.textSecondary} value={city} onChangeText={setCity} />
      <TextInput style={styles.input} placeholder="Sector" placeholderTextColor={COLORS.textSecondary} value={sector} onChangeText={setSector} />
      <TextInput style={styles.input} placeholder="Teléfono (10 dígitos)" placeholderTextColor={COLORS.textSecondary} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <TextInput style={styles.input} placeholder="WhatsApp (10 dígitos)" placeholderTextColor={COLORS.textSecondary} value={whatsapp} onChangeText={setWhatsapp} keyboardType="phone-pad" />
      <TextInput style={styles.input} placeholder="Latitud (ej. 19.45)" placeholderTextColor={COLORS.textSecondary} value={lat} onChangeText={setLat} keyboardType="decimal-pad" />
      <TextInput style={styles.input} placeholder="Longitud (ej. -70.70)" placeholderTextColor={COLORS.textSecondary} value={lng} onChangeText={setLng} keyboardType="decimal-pad" />
      <TouchableOpacity style={styles.btn} disabled={busy} onPress={() => selected
        ? run(() => updateBusiness(selected.id, input), 'Negocio actualizado.')
        : run(() => registerBusiness(input), 'Negocio registrado. Quedó en revisión: no aparecerá como verificado hasta que un administrador lo apruebe.')}>
        <Text style={styles.btnText}>{selected ? 'Guardar cambios' : 'Registrar negocio'}</Text>
      </TouchableOpacity>
      {selected ? (
        <>
          <Text style={styles.section}>Horarios</Text>
          {hours.map((h, i) => (
            <View key={h.day_of_week} style={styles.hourRow}>
              <Text style={styles.hourDay}>{DAY_NAMES[h.day_of_week]}</Text>
              <TouchableOpacity style={styles.hourBtn} onPress={() => setHours(hours.map((x, j) => j === i ? { ...x, is_closed: !x.is_closed } : x))}>
                <Text style={styles.hourBtnText}>{h.is_closed ? 'Cerrado' : 'Abierto'}</Text>
              </TouchableOpacity>
              {!h.is_closed ? (<>
                <TextInput style={styles.hourInput} value={h.open_time ?? ''} onChangeText={(v) => setHours(hours.map((x, j) => j === i ? { ...x, open_time: v } : x))} placeholder="08:00" placeholderTextColor={COLORS.textSecondary} />
                <TextInput style={styles.hourInput} value={h.close_time ?? ''} onChangeText={(v) => setHours(hours.map((x, j) => j === i ? { ...x, close_time: v } : x))} placeholder="18:00" placeholderTextColor={COLORS.textSecondary} />
              </>) : null}
            </View>
          ))}
          <TouchableOpacity style={styles.btn} disabled={busy} onPress={() => run(() => saveBusinessHours(selected.id, hours), 'Horarios guardados.')}><Text style={styles.btnText}>Guardar horarios</Text></TouchableOpacity>
          <Text style={styles.section}>Producto o servicio nuevo</Text>
          <TextInput style={styles.input} placeholder="Nombre del producto o servicio" placeholderTextColor={COLORS.textSecondary} value={productName} onChangeText={setProductName} />
          <TextInput style={styles.input} placeholder="Precio en RD$ (opcional)" placeholderTextColor={COLORS.textSecondary} value={productPrice} onChangeText={setProductPrice} keyboardType="decimal-pad" />
          <TouchableOpacity style={styles.btn} disabled={busy} onPress={() => run(async () => { await addProduct(selected.id, { name: productName.trim(), description: null, price: productPrice ? Number(productPrice) : null, currency: 'DOP', is_available: true }); setProductName(''); setProductPrice(''); }, 'Producto publicado.')}>
            <Text style={styles.btnText}>Publicar producto</Text>
          </TouchableOpacity>
          <Text style={styles.section}>Oferta nueva</Text>
          <TextInput style={styles.input} placeholder="Título de la oferta" placeholderTextColor={COLORS.textSecondary} value={offerTitle} onChangeText={setOfferTitle} />
          <TextInput style={styles.input} placeholder="Descuento % (1-100, opcional)" placeholderTextColor={COLORS.textSecondary} value={offerDiscount} onChangeText={setOfferDiscount} keyboardType="number-pad" />
          <TextInput style={styles.input} placeholder="Vence el (AAAA-MM-DD)" placeholderTextColor={COLORS.textSecondary} value={offerEnds} onChangeText={setOfferEnds} />
          <TouchableOpacity style={styles.btn} disabled={busy} onPress={() => run(async () => {
            await addOffer(selected.id, { title: offerTitle.trim(), discount_percent: offerDiscount ? Number(offerDiscount) : null, starts_at: new Date().toISOString(), ends_at: `${offerEnds}T23:59:59-04:00` });
            setOfferTitle(''); setOfferDiscount(''); setOfferEnds('');
          }, 'Oferta publicada. Se dejará de mostrar sola cuando venza.')}>
            <Text style={styles.btnText}>Publicar oferta</Text>
          </TouchableOpacity>
          <Text style={styles.section}>Reseñas para responder ({reviews.length})</Text>
          {reviews.length === 0 ? <Text style={styles.meta}>Aún no hay reseñas en este negocio.</Text> : reviews.map((r) => (
            <View key={r.id} style={styles.card}>
              <Text style={styles.meta}>⭐ {r.rating} · {r.comment ?? '(sin comentario)'}</Text>
              {(r.replies ?? []).map((x) => <Text key={x.id} style={styles.meta}>Tu respuesta: {x.reply}</Text>)}
              {replyingTo === r.id ? (<>
                <TextInput style={styles.input} placeholder="Tu respuesta como propietario" placeholderTextColor={COLORS.textSecondary} value={replyText} onChangeText={setReplyText} multiline />
                <TouchableOpacity style={styles.btn} disabled={busy} onPress={() => run(async () => { await replyToReview(r.id, replyText); setReplyText(''); setReplyingTo(null); }, 'Respuesta publicada.')}>
                  <Text style={styles.btnText}>Enviar respuesta</Text>
                </TouchableOpacity>
              </>) : (
                <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={() => { setReplyingTo(r.id); setReplyText(''); }}><Text style={styles.btnText}>Responder</Text></TouchableOpacity>
              )}
            </View>
          ))}
          <TouchableOpacity style={[styles.btn, styles.btnGhost]} onPress={() => { setSelected(null); setStats(null); setReviews([]); }}><Text style={styles.btnText}>← Volver a mis negocios</Text></TouchableOpacity>
        </>
      ) : null}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  c: { flex: 1, backgroundColor: COLORS.background },
  t: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginBottom: 12 },
  section: { color: COLORS.white, fontWeight: '800', fontSize: 17, marginTop: 20, marginBottom: 8 },
  label: { color: COLORS.white, fontWeight: '700', marginBottom: 6 },
  input: { backgroundColor: COLORS.surface, color: COLORS.white, borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  btn: { backgroundColor: COLORS.blue, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8 },
  btnGhost: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  btnText: { color: '#06263A', fontWeight: '800', fontSize: 15 },
  err: { color: COLORS.danger, marginBottom: 8 },
  ok: { color: COLORS.green, marginBottom: 8 },
  meta: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19 },
  card: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  cardSel: { borderColor: COLORS.blue },
  cardName: { color: COLORS.white, fontWeight: '700', fontSize: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: { backgroundColor: COLORS.surface, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1, borderColor: COLORS.border },
  chipOn: { borderColor: COLORS.blue, backgroundColor: COLORS.surfaceLight },
  chipText: { color: COLORS.white, fontSize: 12 },
  hourRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  hourDay: { color: COLORS.white, width: 90, fontWeight: '700' },
  hourBtn: { backgroundColor: COLORS.surface, borderRadius: 10, padding: 8, borderWidth: 1, borderColor: COLORS.border },
  hourBtnText: { color: COLORS.white, fontSize: 12 },
  hourInput: { backgroundColor: COLORS.surface, color: COLORS.white, borderRadius: 10, padding: 8, width: 64, borderWidth: 1, borderColor: COLORS.border, textAlign: 'center' },
});
