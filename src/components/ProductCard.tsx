import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, STORE_URL, TINT } from '../lib/config';
import { Product, useApp } from '../lib/state';

export const photoUrl = (p: Product) => (p.img ? p.img : p.i ? `${STORE_URL}/img/${p.id}.jpg` : null);

export function ProductCard({ p, width }: { p: Product; width?: number }) {
  const { cats, money, unitName, cart, add, t, priceOf } = useApp();
  const u = p.u[0][0];
  const q = cart[p.id + '|' + u] || 0;
  const cat = cats.find((c) => c.id === p.c);
  const url = photoUrl(p);
  return (
    <Pressable onPress={() => router.push(`/product/${p.id}`)} style={[s.card, width ? { width } : { flex: 1 }]}>
      <View style={[s.img, { backgroundColor: TINT[p.c] || '#f1f5f9' }]}>
        {url ? <Image source={{ uri: url }} style={StyleSheet.absoluteFill} contentFit="contain" transition={120} /> : <Text style={{ fontSize: 44 }}>{cat?.icon || '🛒'}</Text>}
        {p.o ? <View style={s.oos}><Text style={s.oosT}>{t('oos')}</Text></View> : null}
      </View>
      <Text numberOfLines={2} style={s.name}>{p.n}</Text>
      <Text style={s.unit}>{unitName(u)}</Text>
      <View style={s.bot}>
        <Text style={s.price}>{money(priceOf(p, u))}</Text>
        {p.o ? null : (
          <Pressable onPress={() => (p.u.length > 1 ? router.push(`/product/${p.id}`) : add(p.id, u))} style={s.add} hitSlop={6}>
            <Text style={s.addT}>{q && p.u.length === 1 ? q : '+'}</Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: COLORS.line, padding: 8, margin: 4, gap: 4 },
  img: { aspectRatio: 1.15, borderRadius: 10, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  name: { fontSize: 13, fontWeight: '600', color: COLORS.ink, height: 36, lineHeight: 18 },
  unit: { fontSize: 12, color: COLORS.mut },
  bot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  price: { fontSize: 14, fontWeight: '800', color: COLORS.ink },
  add: { backgroundColor: COLORS.y, width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  addT: { fontSize: 20, fontWeight: '800', color: COLORS.ink, lineHeight: 24 },
  oos: { position: 'absolute', top: 6, start: 6, backgroundColor: '#9ca3af', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  oosT: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
