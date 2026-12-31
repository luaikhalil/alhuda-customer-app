import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { Box, Btn, Row } from '../../components/ui';
import { rpc } from '../../lib/api';
import { COLORS, WHATSAPP } from '../../lib/config';
import { STATUS_IDX, STEPS_D, STEPS_P } from '../../lib/i18n';
import { useApp } from '../../lib/state';
import { statusLabel } from '../(tabs)/orders';

export default function OrderPage() {
  const { no } = useLocalSearchParams<{ no: string }>();
  const { token, t, money, lang, add, unitName } = useApp();
  const [o, setO] = useState<any>(null);
  useEffect(() => {
    if (!token) return;
    rpc<any>('store_cust_orders', { p_token: token }).then((r) => setO((r.orders || []).find((x: any) => x.order_no === no) || false)).catch(() => setO(false));
  }, [token, no]);
  if (!o) return <View style={{ padding: 30 }}><Text>{o === false ? t('noResults') : t('loading')}</Text></View>;
  const steps = (o.method === 'pickup' ? STEPS_P : STEPS_D)[lang === 'ar' ? 0 : 1];
  const idx = STATUS_IDX[o.status] ?? 0;
  const reorder = () => { (o.items || []).forEach((i: any) => add(i.id, i.unit, i.qty)); router.replace('/(tabs)/cart'); };
  return (
    <ScrollView contentContainerStyle={{ padding: 12, gap: 12 }} style={{ backgroundColor: COLORS.g }}>
      <Stack.Screen options={{ title: no }} />
      <Box>
        {o.status === 'cancelled' ? <Text style={{ color: COLORS.red, fontWeight: '800' }}>{statusLabel('cancelled', o.method, lang)}</Text> : (
          <Row style={{ alignItems: 'flex-start' }}>
            {steps.map((s, i) => (
              <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: i <= idx ? COLORS.ok : COLORS.line }}>
                  <Text style={{ color: '#fff', fontWeight: '800' }}>{i <= idx ? '✓' : i + 1}</Text>
                </View>
                <Text style={{ fontSize: 11, textAlign: 'center', fontWeight: i === idx ? '800' : '500' }}>{s}</Text>
              </View>
            ))}
          </Row>
        )}
      </Box>
      <Box>
        {(o.items || []).map((i: any, k: number) => (
          <Row key={k}><Text style={{ flex: 1 }}>{i.name} ({unitName(i.unit)}) × {i.qty}</Text><Text style={{ fontWeight: '700' }}>{money(i.price * i.qty)}</Text></Row>
        ))}
        <Row><Text>{t('fee')}</Text><Text>{money(+o.delivery_fee)}</Text></Row>
        <Row><Text style={{ fontWeight: '900' }}>{t('total')}</Text><Text style={{ fontWeight: '900' }}>{money(+o.total)}</Text></Row>
      </Box>
      <Btn title={t('reorder')} kind="yellow" onPress={reorder} />
      <Btn title={`💬 ${t('wa')}`} kind="green" onPress={() => Linking.openURL(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('#' + no)}`)} />
    </ScrollView>
  );
}
