import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn } from '../../components/ui';
import { ProductCard } from '../../components/ProductCard';
import { COLORS, PHONE, TINT, WHATSAPP } from '../../lib/config';
import { useApp } from '../../lib/state';

export default function Home() {
  const { ready, error, reload, cats, products, t, lang, settings } = useApp();
  const [q, setQ] = useState('');
  const best = useMemo(() => products.filter((p) => p.i && !p.o && (p.s || 0) > 0).slice(0, 16), [products]);
  const photos = useMemo(() => products.filter((p) => p.i && !p.o).slice(0, 16), [products]);
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 }}>
        {error ? (<><Text style={{ textAlign: 'center' }}>{t('offline')}</Text><Btn title={t('retry')} onPress={reload} /></>) : (<><ActivityIndicator size="large" color={COLORS.ink} /><Text>{t('loading')}</Text></>)}
      </View>
    );
  }
  const go = () => q.trim() && router.push({ pathname: '/search', params: { q: q.trim() } });
  const rail = best.length >= 6 ? best : photos;
  const banner = settings.banner[lang];
  return (
    <ScrollView style={{ flex: 1, backgroundColor: COLORS.g }} contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
      <View style={s.top}>
        <View style={s.search}>
          <TextInput value={q} onChangeText={setQ} onSubmitEditing={go} placeholder={t('search')} placeholderTextColor="#9ca3af" returnKeyType="search" style={{ flex: 1, fontSize: 16, paddingHorizontal: 12, textAlign: 'auto' }} />
          <Pressable onPress={go} style={s.sbtn}><Text style={{ fontSize: 18 }}>🔍</Text></Pressable>
        </View>
      </View>
      {!settings.open ? <View style={[s.note, { backgroundColor: '#fee2e2' }]}><Text style={{ fontWeight: '800', color: '#b91c1c' }}>⛔ {t('closed')}</Text></View> : banner ? <View style={s.note}><Text style={{ fontWeight: '700', color: '#92400e' }}>📢 {banner}</Text></View> : null}
      <View style={s.help}>
        <Pressable style={s.helpB} onPress={() => Linking.openURL('tel:' + PHONE)}><Text style={s.helpT}>📞 {t('call')}</Text></Pressable>
        <Pressable style={s.helpB} onPress={() => Linking.openURL('https://wa.me/' + WHATSAPP)}><Text style={s.helpT}>💬 {t('wa')}</Text></Pressable>
      </View>
      <Text style={s.sec}>{t('cats')}</Text>
      <View style={s.grid}>
        {cats.map((c) => (
          <Pressable key={c.id} style={s.cat} onPress={() => router.push(`/category/${c.id}`)}>
            <View style={[s.catI, { backgroundColor: TINT[c.id] || '#f1f5f9' }]}><Text style={{ fontSize: 34 }}>{c.icon}</Text></View>
            <Text numberOfLines={2} style={s.catT}>{c[lang]}</Text>
          </Pressable>
        ))}
      </View>
      {rail.length ? (<>
        <Text style={s.sec}>🔥 {t('best')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 8 }}>
          {rail.map((p) => <ProductCard key={p.id} p={p} width={150} />)}
        </ScrollView>
      </>) : null}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  top: { backgroundColor: COLORS.y, padding: 10 },
  search: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, alignItems: 'center', overflow: 'hidden' },
  sbtn: { backgroundColor: COLORS.ink, paddingHorizontal: 16, height: 46, alignItems: 'center', justifyContent: 'center' },
  note: { backgroundColor: '#fef3c7', padding: 10, margin: 10, borderRadius: 10 },
  help: { flexDirection: 'row', gap: 8, padding: 10 },
  helpB: { flex: 1, backgroundColor: '#fff', borderRadius: 10, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: COLORS.line },
  helpT: { fontWeight: '700', color: COLORS.ink },
  sec: { fontSize: 18, fontWeight: '800', marginHorizontal: 14, marginTop: 10, marginBottom: 6, color: COLORS.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 6 },
  cat: { width: '33.33%', alignItems: 'center', padding: 6, gap: 6 },
  catI: { width: 76, height: 76, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  catT: { fontSize: 12, fontWeight: '700', textAlign: 'center', color: COLORS.ink },
});
