import { Tabs } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';
import { COLORS } from '../../lib/config';
import { useApp } from '../../lib/state';

const ic = (e: string) => ({ focused }: { focused: boolean }) => <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>{e}</Text>;

export default function TabsLayout() {
  const { t, cartCount } = useApp();
  return (
    <Tabs screenOptions={{ headerStyle: { backgroundColor: COLORS.y }, headerTintColor: COLORS.ink, headerTitleStyle: { fontWeight: '800' }, tabBarActiveTintColor: COLORS.ink, tabBarStyle: { height: 62, paddingBottom: 8, paddingTop: 4 }, tabBarLabelStyle: { fontSize: 12, fontWeight: '700' } }}>
      <Tabs.Screen name="index" options={{ title: t('home'), headerTitle: 'الهدى أدفانس', tabBarIcon: ic('🏠') }} />
      <Tabs.Screen name="categories" options={{ title: t('cats'), tabBarIcon: ic('🗂️') }} />
      <Tabs.Screen name="cart" options={{ title: t('cart'), tabBarIcon: ic('🛒'), tabBarBadge: cartCount || undefined, tabBarBadgeStyle: { backgroundColor: COLORS.red } }} />
      <Tabs.Screen name="orders" options={{ title: t('orders'), tabBarIcon: ic('📦') }} />
      <Tabs.Screen name="account" options={{ title: t('account'), tabBarIcon: ic('👤') }} />
    </Tabs>
  );
}
