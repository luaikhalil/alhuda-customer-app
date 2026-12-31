import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { I18nManager } from 'react-native';
import { rpc, sb } from './api';
import { DEFAULTS, STORE_URL, SUPABASE_URL } from './config';
import { Lang, tr } from './i18n';
import { registerPush } from './push';

export type Product = {
  id: number; n: string; r?: string; c: string; u: [string, number, number?][];
  i?: number; s?: number; o?: number; h?: number; img?: string; _s?: string;
};
export type Cat = { id: string; icon: string; ar: string; en: string; count?: number };
export type Customer = { id: string; phone: string; name: string };
export type Address = { id: string; label?: string; address: string; lat?: number | null; lng?: number | null; is_default?: boolean };
export type Settings = {
  minOrder: number; zones: { id: string; ar: string; en: string; fee: number }[];
  geo: { lat: number; lng: number; tiers: { km: number; fee: number }[] } | null;
  wallets: Record<string, string>; open: boolean; banner: { ar: string; en: string };
};

export const norm = (s: string) =>
  (s || '').toLowerCase().replace(/[\u064B-\u065F\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();

type Ctx = {
  ready: boolean; error: boolean; reload: () => void;
  products: Product[]; cats: Cat[]; pm: Map<number, Product>; unitName: (u: string) => string;
  settings: Settings; lang: Lang; t: (k: string) => string; setLang: (l: Lang) => void; money: (n: number) => string;
  cart: Record<string, number>; add: (id: number, u: string, d?: number) => void; setQty: (id: number, u: string, q: number) => void; clearCart: () => void;
  cartCount: number; cartItems: { p: Product; u: string; q: number; price: number }[]; subtotal: number; priceOf: (p: Product, u: string) => number;
  token: string | null; customer: Customer | null; addresses: Address[]; favorites: number[];
  login: (phone: string, pass: string) => Promise<string | null>;
  register: (phone: string, name: string, pass: string) => Promise<string | null>;
  toggleFav: (id: number) => Promise<boolean>;
  logout: () => Promise<void>; refreshMe: () => Promise<void>;
  search: (q: string) => Product[];
};
const C = createContext<Ctx>(null as any);
export const useApp = () => useContext(C);

const defaultSettings: Settings = {
  minOrder: DEFAULTS.minOrder, zones: DEFAULTS.zones, geo: null, wallets: {}, open: true, banner: { ar: '', en: '' },
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [cats, setCats] = useState<Cat[]>([]);
  const [units, setUnits] = useState<{ ar: Record<string, string>; en: Record<string, string> }>({ ar: {}, en: {} });
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [lang, setLangState] = useState<Lang>('ar');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [token, setToken] = useState<string | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const loaded = useRef(false);

  const pm = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const load = useCallback(async () => {
    setError(false);
    try {
      let raw: any;
      try {
        const r = await fetch(`${STORE_URL}/catalog.json`, { headers: { 'Cache-Control': 'no-cache' } });
        if (!r.ok) throw new Error('catalog');
        raw = await r.json();
        AsyncStorage.setItem('catalog_v1', JSON.stringify(raw)).catch(() => {});
      } catch (e) {
        const c = await AsyncStorage.getItem('catalog_v1');
        if (!c) throw e;
        raw = JSON.parse(c);
      }
      let prods: Product[] = (raw.products as Product[]).filter((p) => !p.h && p.u && p.u.length);
      const S: Settings = { ...defaultSettings };
      try {
        const [ov, st] = await Promise.all([sb<any[]>('store_overrides?select=*&limit=5000'), sb<any[]>('store_settings?select=*')]);
        const s: Record<string, any> = {};
        st.forEach((x) => (s[x.key] = x.value));
        if (Array.isArray(s.zones) && s.zones.length) S.zones = s.zones;
        if (s.minOrder != null && Number(s.minOrder) >= 0) S.minOrder = Number(s.minOrder);
        if (s.wallets && typeof s.wallets === 'object') S.wallets = s.wallets;
        if (s.deliveryGeo && Number(s.deliveryGeo.lat) && Number(s.deliveryGeo.lng) && Array.isArray(s.deliveryGeo.tiers) && s.deliveryGeo.tiers.length) S.geo = s.deliveryGeo;
        S.open = s.open !== false;
        if (s.banner) S.banner = s.banner;
        const om = new Map(ov.map((x) => [x.product_id, x]));
        prods = prods.filter((p) => {
          const o: any = om.get(p.id);
          if (!o) return true;
          if (o.hidden) return false;
          if (o.out === true) p.o = 1; else if (o.out === false) p.o = 0;
          if (o.price) p.u.forEach((x) => { if (o.price[x[0]] > 0) x[1] = Number(o.price[x[0]]); });
          if (o.photo) { p.i = 1; p.img = `${SUPABASE_URL}/storage/v1/object/public/pilot/${o.photo}?v=${String(o.updated_at || '').slice(0, 19).replace(/\D/g, '')}`; }
          return true;
        });
      } catch (e) { /* settings are optional */ }
      const rank = (p: Product) => (p.o ? -1000 : 0) + (p.s || 0) + (p.i ? 100 : 0);
      prods.sort((a, b) => rank(b) - rank(a));
      const cc: Record<string, number> = {};
      prods.forEach((p) => (cc[p.c] = (cc[p.c] || 0) + 1));
      setCats((raw.cats as Cat[]).map((c) => ({ ...c, count: cc[c.id] || 0 })).filter((c) => c.count));
      setUnits({ ar: raw.units_ar || {}, en: raw.units_en || {} });
      setProducts(prods);
      setSettings(S);
      setReady(true);
    } catch (e) {
      setError(true);
    }
  }, []);

  const refreshMe = useCallback(async () => {
    const tk = await SecureStore.getItemAsync('cust_token').catch(() => null);
    if (!tk) { setToken(null); setCustomer(null); setAddresses([]); setFavorites([]); return; }
    setToken(tk);
    try {
      const r: any = await rpc('store_cust_me', { p_token: tk });
      if (r.error) { await SecureStore.deleteItemAsync('cust_token').catch(() => {}); setToken(null); setCustomer(null); setAddresses([]); return; }
      setCustomer(r.customer); setAddresses(r.addresses || []); setFavorites(r.favorites || []);
      registerPush(tk).catch(() => {});
    } catch (e) { /* offline: keep token */ }
  }, []);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    (async () => {
      const l = (await AsyncStorage.getItem('lang')) as Lang | null;
      const lg: Lang = l === 'en' ? 'en' : 'ar';
      setLangState(lg);
      const wantRtl = lg === 'ar';
      if (I18nManager.isRTL !== wantRtl) { I18nManager.allowRTL(wantRtl); I18nManager.forceRTL(wantRtl); }
      const c = await AsyncStorage.getItem('cart_v1');
      if (c) try { setCart(JSON.parse(c)); } catch (e) { /* ignore */ }
      load();
      refreshMe();
    })();
  }, [load, refreshMe]);

  const persist = (c: Record<string, number>) => { AsyncStorage.setItem('cart_v1', JSON.stringify(c)).catch(() => {}); return c; };
  const setQty = useCallback((id: number, u: string, q: number) => {
    setCart((prev) => { const n = { ...prev }; const k = id + '|' + u; if (q <= 0) delete n[k]; else n[k] = Math.min(q, 999); return persist(n); });
  }, []);
  const add = useCallback((id: number, u: string, d = 1) => {
    setCart((prev) => { const n = { ...prev }; const k = id + '|' + u; const q = (n[k] || 0) + d; if (q <= 0) delete n[k]; else n[k] = Math.min(q, 999); return persist(n); });
  }, []);
  const clearCart = useCallback(() => setCart(persist({})), []);

  const priceOf = useCallback((p: Product, u: string) => { const x = p.u.find((y) => y[0] === u); return x ? x[1] : p.u[0][1]; }, []);
  const cartItems = useMemo(
    () => Object.entries(cart).map(([k, q]) => { const [id, u] = k.split('|'); const p = pm.get(+id); return p ? { p, u, q, price: priceOf(p, u) } : null; }).filter(Boolean) as any[],
    [cart, pm, priceOf],
  );
  const cartCount = useMemo(() => cartItems.reduce((a, i) => a + i.q, 0), [cartItems]);
  const subtotal = useMemo(() => cartItems.reduce((a, i) => a + i.q * i.price, 0), [cartItems]);

  const setLang = (l: Lang) => {
    AsyncStorage.setItem('lang', l).catch(() => {});
    setLangState(l);
    const wantRtl = l === 'ar';
    I18nManager.allowRTL(wantRtl); I18nManager.forceRTL(wantRtl); // layout direction applies on next app start
  };
  const t = useCallback((k: string) => tr(k, lang), [lang]);
  const money = useCallback((n: number) => Number(n).toLocaleString('en-US') + (lang === 'ar' ? ' ر.ي' : ' YER'), [lang]);
  const unitName = useCallback((u: string) => (lang === 'ar' ? units.ar : units.en)[u] || u, [lang, units]);

  const idx = useRef<Map<number, string>>(new Map());
  const search = useCallback((q: string) => {
    const toks = norm(q).split(' ').filter(Boolean);
    if (!toks.length) return [];
    if (!idx.current.size) products.forEach((p) => idx.current.set(p.id, norm(p.n + ' ' + (p.r || ''))));
    return products.filter((p) => { const s = idx.current.get(p.id) || ''; return toks.every((x) => s.includes(x)); });
  }, [products]);
  useEffect(() => { idx.current = new Map(); }, [products]);

  const authDone = async (r: any) => {
    await SecureStore.setItemAsync('cust_token', r.token);
    await refreshMe();
  };
  const login = async (phone: string, pass: string) => {
    try { const r: any = await rpc('store_cust_login', { p_phone: phone, p_pass: pass }); if (r.ok) { await authDone(r); return null; } return 'auth'; } catch (e) { return 'fail'; }
  };
  const register = async (phone: string, name: string, pass: string) => {
    try { const r: any = await rpc('store_cust_register', { p_phone: phone, p_name: name, p_pass: pass }); if (r.ok) { await authDone(r); return null; } return r.error || 'fail'; } catch (e) { return 'fail'; }
  };
  const toggleFav = async (id: number) => {
    if (!token) return false;
    const on = !favorites.includes(id);
    setFavorites((f) => (on ? [...f, id] : f.filter((x) => x !== id)));
    try { await rpc('store_cust_favorite_set', { p_token: token, p_product: id, p_on: on }); } catch (e) { setFavorites((f) => (on ? f.filter((x) => x !== id) : [...f, id])); }
    return true;
  };
  const logout = async () => {
    const tk = token;
    if (tk) rpc('store_cust_logout', { p_token: tk }).catch(() => {});
    await SecureStore.deleteItemAsync('cust_token').catch(() => {});
    setToken(null); setCustomer(null); setAddresses([]); setFavorites([]);
  };

  const value: Ctx = {
    ready, error, reload: load, products, cats, pm, unitName, settings, lang, t, setLang, money, cart, add, setQty, clearCart,
    cartCount, cartItems, subtotal, priceOf, token, customer, addresses, favorites, login, register, toggleFav, logout, refreshMe, search,
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
