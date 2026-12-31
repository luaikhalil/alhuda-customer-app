import React, { useMemo } from 'react';
import { ProductGrid } from '../components/ProductGrid';
import { useApp } from '../lib/state';

export default function Favorites() {
  const { favorites, pm } = useApp();
  const data = useMemo(() => favorites.map((id) => pm.get(id)).filter(Boolean) as any[], [favorites, pm]);
  return <ProductGrid data={data} />;
}
