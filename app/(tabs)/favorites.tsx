import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '../../constants/theme';
import { EmptyState } from '../../components/EmptyState';
import { BusinessCard } from '../../components/BusinessCard';
import { useFavorites } from '../../hooks/useFavorites';
export default function FavoritesScreen() {
  const { lists, loading, error, needsLogin, refresh } = useFavorites();
  const listNames = Object.keys(lists);
  return (
    <ScrollView style={styles.c} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={styles.t}>❤️ Favoritos</Text>
      {loading ? <ActivityIndicator color={COLORS.blue} /> : needsLogin ? (
        <><EmptyState title="Inicia sesión para ver tus favoritos" message="Tus favoritos se guardan en tu cuenta y se sincronizan entre dispositivos." />
        <TouchableOpacity style={styles.btn} onPress={() => router.push('/auth')}><Text style={styles.btnText}>Iniciar sesión</Text></TouchableOpacity></>
      ) : error ? (
        <><EmptyState title="No se pudieron cargar los favoritos" message={error} />
        <TouchableOpacity style={styles.btn} onPress={refresh}><Text style={styles.btnText}>Reintentar</Text></TouchableOpacity></>
      ) : listNames.length === 0 ? (
        <EmptyState title="Aún no tienes favoritos" message="Explora negocios y toca el corazón para guardarlos aquí, organizados por listas." />
      ) : listNames.map((name) => (
        <View key={name}>
          <Text style={styles.list}>{name} ({lists[name].length})</Text>
          {lists[name].map((f) => f.business ? (
            <BusinessCard key={f.id} business={f.business} onPress={() => router.push(`/business/${f.business_id}`)} />
          ) : null)}
        </View>
      ))}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  c: { flex: 1, backgroundColor: COLORS.background },
  t: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginBottom: 12 },
  list: { color: COLORS.white, fontWeight: '700', fontSize: 16, marginTop: 12, marginBottom: 8 },
  btn: { backgroundColor: COLORS.blue, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 12 },
  btnText: { color: '#06263A', fontWeight: '800', fontSize: 15 },
});
