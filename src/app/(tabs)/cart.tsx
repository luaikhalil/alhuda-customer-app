import { router } from 'expo-router';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Row } from '../../components/ui';
import { COLORS } from '../../lib/config';
import { useApp } from '../../lib/state';

export default function Cart() {
  const { cartItems, subtotal, money, unitName, setQty, t, clearCart } = useApp();
  if (!cartItems.length) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 30 }}>
        <Text style={{ fontSize: 60 }}>🛒</Text><Text style={{ fontSize: 18, fontWeight: '800' }}>{t('empty')}</Text>
        <Btn title={t('shop')} kind="yellow" onPress={() => router.push('/(tabs)')} />
      </View>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.g }}>
      <FlatList
        data={cartItems}
        keyExtractor={(i) => i.p.id + '|' + i.u}
        contentContainerStyle={{ padding: 10, gap: 8 }}
        renderItem={({ item: i }) => (
          <View style={s.row}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text numberOfLines={2} style={{ fontWeight: '700', color: COLORS.ink }}>{i.p.n}</Text>
              <Text style={{ color: COLORS.mut, fontSize: 12 }}>{unitName(i.u)} · {money(i.price)}</Text>
              <Text style={{ fontWeight: '800' }}>{money(i.price * i.q)}</Text>
            </View>
            <View style={s.qty}>
              <Pressable style={s.qb} onPress={() => setQty(i.p.id, i.u, i.q - 1)}><Text style={s.qt}>−</Text></Pressable>
              <Text style={{ fontWeight: '800', minWidth: 26, textAlign: 'center' }}>{i.q}</Text>
              <Pressable style={s.qb} onPress={() => setQty(i.p.id, i.u, i.q + 1)}><Text style={s.qt}>+</Text></Pressable>
            </View>
          </View>
        )}
        ListFooterComponent={<Pressable onPress={clearCart} style={{ padding: 12, alignItems: 'center' }}><Text style={{ color: COLORS.red, fontWeight: '700' }}>🗑</Text></Pressable>}
      />
      <View style={s.bar}>
        <Row><Text style={{ fontSize: 16 }}>{t('subtotal')}</Text><Text style={{ fontSize: 18, fontWeight: '900' }}>{money(subtotal)}</Text></Row>
        <Btn title={t('checkout')} kind="dark" onPress={() => router.push('/checkout')} />
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: COLORS.line },
  qty: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.line, borderRadius: 10 },
  qb: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' }, qt: { fontSize: 20, fontWeight: '800' },
  bar: { backgroundColor: '#fff', padding: 14, gap: 10, borderTopWidth: 1, borderColor: COLORS.line },
});
