import { Image } from 'expo-image';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Btn, Row } from '../../components/ui';
import { ProductCard, photoUrl } from '../../components/ProductCard';
import { COLORS, TINT } from '../../lib/config';
import { useApp } from '../../lib/state';

export default function ProductPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { pm, products, cats, money, unitName, add, cart, setQty, t, lang, favorites, toggleFav, token } = useApp();
  const p = pm.get(Number(id));
  const [ui, setUi] = useState(0);
  const similar = useMemo(() => (p ? products.filter((x) => x.c === p.c && x.id !== p.id && x.i && !x.o).slice(0, 10) : []), [products, p]);
  if (!p) return <View style={{ padding: 30 }}><Text>{t('noResults')}</Text></View>;
  const [u, price] = p.u[ui];
  const q = cart[p.id + '|' + u] || 0;
  const url = photoUrl(p);
  const cat = cats.find((c) => c.id === p.c);
  return (
    <ScrollView style={{ backgroundColor: COLORS.g }} contentContainerStyle={{ paddingBottom: 30 }}>
      <Stack.Screen options={{ title: cat ? cat[lang] : '' }} />
      <View style={[s.img, { backgroundColor: TINT[p.c] || '#f1f5f9' }]}>
        {url ? <Image source={{ uri: url }} style={StyleSheet.absoluteFill} contentFit="contain" /> : <Text style={{ fontSize: 90 }}>{cat?.icon || '🛒'}</Text>}
      </View>
      <View style={s.body}>
        <Row style={{ alignItems: 'flex-start', gap: 10 }}>
          <Text style={[s.name, { flex: 1 }]}>{p.n}</Text>
          <Pressable hitSlop={10} onPress={() => (token ? toggleFav(p.id) : router.push('/login'))}><Text style={{ fontSize: 28 }}>{favorites.includes(p.id) ? '❤️' : '🤍'}</Text></Pressable>
        </Row>
        {p.r && p.r !== p.n ? <Text style={{ color: COLORS.mut }}>{p.r}</Text> : null}
        <Text style={s.price}>{money(price)}</Text>
        {p.u.length > 1 ? (
          <View style={s.chips}>
            {p.u.map((x, i) => (
              <Pressable key={x[0]} onPress={() => setUi(i)} style={[s.chip, i === ui && { backgroundColor: COLORS.y, borderColor: COLORS.yd }]}>
                <Text style={{ fontWeight: '700', color: COLORS.ink }}>{unitName(x[0])}{x[2] && x[2] > 1 ? ` (${x[2]})` : ''}</Text>
                <Text style={{ fontSize: 12, color: COLORS.mut }}>{money(x[1])}</Text>
              </Pressable>
            ))}
          </View>
        ) : <Text style={{ color: COLORS.mut }}>{unitName(u)}</Text>}
        {p.o ? (
          <View style={s.oos}><Text style={{ fontWeight: '800', color: '#fff' }}>{t('oos')}</Text></View>
        ) : q ? (
          <Row style={{ gap: 10 }}>
            <View style={s.qty}>
              <Pressable style={s.qb} onPress={() => setQty(p.id, u, q - 1)}><Text style={s.qt}>−</Text></Pressable>
              <Text style={{ fontSize: 18, fontWeight: '800', minWidth: 36, textAlign: 'center' }}>{q}</Text>
              <Pressable style={s.qb} onPress={() => setQty(p.id, u, q + 1)}><Text style={s.qt}>+</Text></Pressable>
            </View>
            <Btn title={t('cart')} kind="dark" onPress={() => router.push('/(tabs)/cart')} style={{ flex: 1 }} />
          </Row>
        ) : (
          <Btn title={`${t('add')} · ${money(price)}`} kind="yellow" onPress={() => add(p.id, u)} />
        )}
      </View>
      {similar.length ? (
        <View><Text style={s.sec}>{lang === 'ar' ? 'منتجات مشابهة' : 'Similar items'}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 8 }}>
            {similar.map((x) => <ProductCard key={x.id} p={x} width={150} />)}
          </ScrollView></View>
      ) : null}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  img: { height: 300, alignItems: 'center', justifyContent: 'center' },
  body: { backgroundColor: '#fff', padding: 16, gap: 12, borderTopLeftRadius: 20, borderTopRightRadius: 20, marginTop: -18 },
  name: { fontSize: 19, fontWeight: '800', color: COLORS.ink }, price: { fontSize: 24, fontWeight: '900', color: COLORS.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: COLORS.line, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center' },
  oos: { backgroundColor: '#9ca3af', borderRadius: 12, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  qty: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.line, borderRadius: 12 },
  qb: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }, qt: { fontSize: 24, fontWeight: '800' },
  sec: { fontSize: 18, fontWeight: '800', margin: 14, color: COLORS.ink },
});
