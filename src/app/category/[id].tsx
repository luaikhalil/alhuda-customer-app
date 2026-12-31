import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { ProductGrid } from '../../components/ProductGrid';
import { useApp } from '../../lib/state';

export default function Category() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products, cats, lang } = useApp();
  const data = useMemo(() => products.filter((p) => p.c === id), [products, id]);
  const c = cats.find((x) => x.id === id);
  return (<><Stack.Screen options={{ title: c ? `${c.icon} ${c[lang]}` : '' }} /><ProductGrid data={data} /></>);
}
