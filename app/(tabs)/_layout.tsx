import React from 'react';
import { Tabs } from 'expo-router';
import { COLORS } from '../../constants/theme';
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: { backgroundColor: COLORS.surface, borderTopColor: COLORS.border }, tabBarActiveTintColor: COLORS.blue, tabBarInactiveTintColor: COLORS.textSecondary }}>
      <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarIcon: () => '🏠' } as any} />
      <Tabs.Screen name="map" options={{ title: 'Mapa', tabBarIcon: () => '🗺️' } as any} />
      <Tabs.Screen name="favorites" options={{ title: 'Favoritos', tabBarIcon: () => '❤️' } as any} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil', tabBarIcon: () => '👤' } as any} />
    </Tabs>
  );
}
