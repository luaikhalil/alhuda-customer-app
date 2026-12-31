import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS, TINT } from '../../lib/config';
import { useApp } from '../../lib/state';

export default function Categories() {
  const { cats, lang } = useApp();
  return (
    <ScrollView style={{ backgroundColor: COLORS.g }} contentContainerStyle={{ padding: 10, gap: 10 }}>
      {cats.map((c) => (
        <Pressable key={c.id} onPress={() => router.push(`/category/${c.id}`)} style={s.row}>
          <View style={[s.ic, { backgroundColor: TINT[c.id] || '#f1f5f9' }]}><Text style={{ fontSize: 30 }}>{c.icon}</Text></View>
          <View style={{ flex: 1 }}><Text style={s.t}>{c[lang]}</Text><Text style={s.n}>{c.count?.toLocaleString('en-US')}</Text></View>
          <Text style={{ fontSize: 20, color: COLORS.mut }}>{lang === 'ar' ? '‹' : '›'}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: COLORS.line },
  ic: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  t: { fontSize: 16, fontWeight: '800', color: COLORS.ink }, n: { color: COLORS.mut, marginTop: 2 },
});
