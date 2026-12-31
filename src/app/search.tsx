import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import { ProductGrid } from '../components/ProductGrid';
import { COLORS } from '../lib/config';
import { useApp } from '../lib/state';

export default function Search() {
  const p = useLocalSearchParams<{ q?: string }>();
  const { search, t } = useApp();
  const [q, setQ] = useState(p.q || '');
  const data = useMemo(() => search(q), [q, search]);
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.g }}>
      <View style={{ padding: 10, backgroundColor: COLORS.y }}>
        <TextInput autoFocus={!p.q} value={q} onChangeText={setQ} placeholder={t('search')} placeholderTextColor="#9ca3af" style={{ backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 12, height: 44, fontSize: 16, textAlign: 'auto' }} />
      </View>
      <ProductGrid data={data} />
    </View>
  );
}
