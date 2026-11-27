import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '../constants/theme';
export default function Layout() {
  return (<>
    <StatusBar style="light" backgroundColor={COLORS.background} />
    <Stack screenOptions={{ headerStyle: { backgroundColor: COLORS.surface }, headerTintColor: COLORS.white, headerTitleStyle: { fontWeight: '700' } }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="business/[id]" options={{ title: 'Negocio' }} />
      <Stack.Screen name="map" options={{ title: 'Mapa' }} />
      <Stack.Screen name="auth" options={{ title: 'Mi cuenta' }} />
      <Stack.Screen name="owner" options={{ title: 'Panel de propietario' }} />
    </Stack>
  </>);
}
