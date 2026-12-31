import React, { useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { COLORS } from '../lib/config';
import { Product, useApp } from '../lib/state';
import { ProductCard } from './ProductCard';

export function ProductGrid({ data, header }: { data: Product[]; header?: React.ReactElement }) {
  const { t } = useApp();
  const [n, setN] = useState(40);
  return (
    <FlatList
      data={data.slice(0, n)}
      numColumns={2}
      keyExtractor={(p) => String(p.id)}
      renderItem={({ item }) => <ProductCard p={item} />}
      onEndReached={() => setN((x) => x + 40)}
      onEndReachedThreshold={0.6}
      contentContainerStyle={{ padding: 8, paddingBottom: 90 }}
      ListHeaderComponent={header}
      ListEmptyComponent={<View style={{ padding: 40, alignItems: 'center' }}><Text style={{ color: COLORS.mut }}>{t('noResults')}</Text></View>}
      initialNumToRender={10}
      windowSize={7}
    />
  );
}
