import * as Notifications from 'expo-notifications';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { COLORS } from '../lib/config';
import { AppProvider, useApp } from '../lib/state';

function Inner() {
  const { t, lang } = useApp();
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      const no = (r.notification.request.content.data as any)?.order_no;
      if (no) router.push(`/order/${no}`);
    });
    return () => sub.remove();
  }, []);
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: COLORS.y }, headerTintColor: COLORS.ink, headerTitleStyle: { fontWeight: '800' } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="category/[id]" options={{ title: '' }} />
        <Stack.Screen name="search" options={{ title: t('search').replace('…', '') }} />
        <Stack.Screen name="product/[id]" options={{ title: '' }} />
        <Stack.Screen name="checkout" options={{ title: t('checkout') }} />
        <Stack.Screen name="order/[no]" options={{ title: t('orderNo') }} />
        <Stack.Screen name="favorites" options={{ title: lang === 'ar' ? 'مفضلتي' : 'Favourites' }} />
        <Stack.Screen name="login" options={{ title: t('login') }} />
      </Stack>
    </>
  );
}

export default function Root() {
  return (
    <AppProvider>
      <Inner />
    </AppProvider>
  );
}
