import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Btn, Row } from '../../components/ui';
import { rpc } from '../../lib/api';
import { COLORS } from '../../lib/config';
import { useApp } from '../../lib/state';

export default function Orders() {
  const { token, t, money, lang } = useApp();
  const [list, setList] = useState<any[] | null>(null);
  useFocusEffect(useCallback(() => {
    if (!token) return;
    rpc<any>('store_cust_orders', { p_token: token }).then((r) => setList(r.ok ? r.orders : [])).catch(() => setList([]));
  }, [token]));
  if (!token) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 30 }}><Text style={{ fontSize: 50 }}>📦</Text><Text style={{ fontWeight: '800' }}>{t('loginNeeded')}</Text><Btn title={t('login')} onPress={() => router.push('/login')} /></View>;
  return (
    <FlatList data={list || []} keyExtractor={(o) => o.order_no} contentContainerStyle={{ padding: 10, gap: 8 }} style={{ backgroundColor: COLORS.g }}
      ListEmptyComponent={<Text style={{ textAlign: 'center', padding: 40, color: COLORS.mut }}>{list ? t('noOrders') : t('loading')}</Text>}
      renderItem={({ item: o }) => (
        <Pressable onPress={() => router.push(`/order/${o.order_no}`)} style={{ backgroundColor: '#fff', borderRadius: 12, padding: 12, gap: 6, borderWidth: 1, borderColor: COLORS.line }}>
          <Row><Text style={{ fontWeight: '800' }}>{o.order_no}</Text><Text style={{ color: COLORS.mut }}>{new Date(o.created_at).toLocaleDateString(lang === 'ar' ? 'ar' : 'en')}</Text></Row>
          <Row><Text>{(o.items || []).length} {t('items')}</Text><Text style={{ fontWeight: '800' }}>{money(+o.total)}</Text></Row>
          <Text style={{ color: COLORS.ink, fontWeight: '700' }}>● {statusLabel(o.status, o.method, lang)}</Text>
        </Pressable>
      )} />
  );
}
export const statusLabel = (s: string, m: string, lang: string) => {
  const ar: any = { new: 'تم الاستلام', confirmed: 'تم التأكيد', preparing: 'جاري التجهيز', out: 'في الطريق', ready: 'جاهز للاستلام', delivered: 'تم التسليم', cancelled: 'ملغي' };
  const en: any = { new: 'Received', confirmed: 'Confirmed', preparing: 'Preparing', out: 'On the way', ready: 'Ready for pickup', delivered: 'Delivered', cancelled: 'Cancelled' };
  return (lang === 'ar' ? ar : en)[s] || s;
};
