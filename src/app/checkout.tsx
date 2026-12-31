import * as Location from 'expo-location';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { Box, Btn, Err, H, Input, Row } from '../components/ui';
import { rpc, sb, sleep } from '../lib/api';
import { COLORS, WALLETS, WHATSAPP } from '../lib/config';
import { Settings, useApp } from '../lib/state';

const hav = (a: number, b: number, c: number, d: number) => {
  const r = (x: number) => (x * Math.PI) / 180;
  const dl = r(c - a), dn = r(d - b);
  const x = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dn / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};
const calcLoc = (geo: NonNullable<Settings['geo']>, lat: number, lng: number) => {
  const d = hav(geo.lat, geo.lng, lat, lng);
  const tier = [...geo.tiers].sort((a, b) => a.km - b.km).find((x) => d <= x.km);
  return { d, ok: !!tier, fee: tier ? tier.fee : 0 };
};

export default function Checkout() {
  const { customer, token, addresses, cartItems, subtotal, settings, money, t, lang, clearCart, setQty, unitName, refreshMe } = useApp();
  const [method, setMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [name, setName] = useState(customer?.name || '');
  const [phone, setPhone] = useState(customer ? customer.phone.replace(/^967/, '0') : '');
  const [addr, setAddr] = useState(addresses.find((a) => a.is_default)?.address || addresses[0]?.address || '');
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(() => { const a = addresses.find((x) => x.is_default) || addresses[0]; return a?.lat && a?.lng ? { lat: a.lat, lng: a.lng } : null; });
  const [zone, setZone] = useState(settings.zones[0]?.id || 'near');
  const [notes, setNotes] = useState('');
  const [pay, setPay] = useState('cod');
  const [save, setSave] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [fail, setFail] = useState<any>(null);
  const [bad, setBad] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const no = useRef('AH' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000));
  useEffect(() => { if (!customer) router.replace('/login'); }, [customer]);

  const geoCalc = settings.geo && loc ? calcLoc(settings.geo, loc.lat, loc.lng) : null;
  const fee = method === 'pickup' ? 0 : settings.geo ? (geoCalc?.fee ?? 0) : settings.zones.find((z) => z.id === zone)?.fee ?? 0;
  const total = subtotal + fee;
  const payOpts = useMemo(() => [['cod', '💵', method === 'pickup' ? 'Cash at pickup' : 'Cash on delivery', method === 'pickup' ? 'الدفع نقداً عند الاستلام' : 'الدفع نقداً عند التوصيل'], ...WALLETS.filter((w) => settings.wallets[w[0]])], [settings.wallets, method]);

  const getGps = async () => {
    setErr(null);
    const p = await Location.requestForegroundPermissionsAsync();
    if (p.status !== 'granted') return setErr(lang === 'ar' ? 'لم يتم السماح بالوصول للموقع' : 'Location permission denied');
    try { const l = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }); setLoc({ lat: l.coords.latitude, lng: l.coords.longitude }); }
    catch (e) { setErr(lang === 'ar' ? 'تعذّر تحديد موقعك' : "Couldn't get your location"); }
  };

  const stockBad = async () => {
    const ids = [...new Set(cartItems.map((i) => i.p.id))];
    const out = new Set<number>(cartItems.filter((i) => i.p.o).map((i) => i.p.id));
    try {
      const ov = await sb<any[]>(`store_overrides?select=product_id,out&product_id=in.(${ids.join(',')})`);
      ov.forEach((o) => { if (o.out === true) out.add(o.product_id); else if (o.out === false) out.delete(o.product_id); });
    } catch (e) { /* fall back to catalog flags */ }
    return cartItems.filter((i) => out.has(i.p.id));
  };

  const waText = (o: any) => [`${lang === 'ar' ? 'طلب جديد' : 'New order'} #${o.no}`, '', ...o.items.map((i: any) => `• ${i.name} (${unitName(i.unit)}) × ${i.qty} = ${i.price * i.qty}`), '', `${t('total')}: ${o.total}`, `${t('name')}: ${o.name}`, `${t('phone')}: ${o.phone}`, o.address].join('\n');

  const submit = async () => {
    setErr(null); setFail(null); setBad([]);
    if (!settings.open) return setErr(t('closed'));
    if (name.trim().length < 2) return setErr(t('name'));
    if (phone.replace(/\D/g, '').length < 9) return setErr(t('phone'));
    if (method === 'delivery') {
      if (subtotal < settings.minOrder) return setErr(`${t('min')}: ${money(settings.minOrder)}`);
      if (settings.geo) { if (!loc) return setErr(t('needLoc')); if (geoCalc && !geoCalc.ok) return setErr(t('outRange')); }
      if (addr.trim().length < 3 && !loc) return setErr(t('addr'));
    }
    setBusy(true);
    const bl = await stockBad();
    if (bl.length) { setBad(bl.map((i) => i.p.n)); setBusy(false); return; }
    const address = method === 'pickup' ? (lang === 'ar' ? 'استلام من المحل' : 'Store pickup') : [addr.trim(), loc ? `📍 https://maps.google.com/?q=${loc.lat},${loc.lng}` : ''].filter(Boolean).join('\n');
    const o = { no: no.current, name: name.trim(), phone: phone.trim(), method, zone: method === 'pickup' ? 'pickup' : settings.geo ? 'gps' : zone, address, notes: notes.trim(), payment: pay, subtotal, fee, total,
      items: cartItems.map((i) => ({ id: i.p.id, name: i.p.n, unit: i.u, qty: i.q, price: i.price })) };
    let ok = false;
    for (let a = 0; a < 3 && !ok; a++) {
      try {
        const r = await rpc<string>('store_cust_place_order', { p_token: token, p_order_no: o.no, p_name: o.name, p_phone: o.phone, p_method: o.method, p_zone: o.zone, p_address: o.address, p_notes: o.notes, p_payment: o.payment, p_subtotal: o.subtotal, p_fee: o.fee, p_total: o.total, p_items: o.items });
        if (r === 'ok') ok = true; else if (r === 'auth') { router.replace('/login'); setBusy(false); return; }
      } catch (e) { /* retry */ }
      if (!ok) await sleep(1200 * (a + 1));
    }
    if (!ok) { setBusy(false); setFail(o); return; }
    if (save && method === 'delivery' && addr.trim().length > 2 && !addresses.some((a) => a.address === addr.trim())) {
      rpc('store_cust_address_save', { p_token: token, p_id: null, p_label: null, p_address: addr.trim(), p_lat: loc?.lat ?? null, p_lng: loc?.lng ?? null, p_default: !addresses.length }).then(refreshMe).catch(() => {});
    }
    clearCart();
    router.replace(`/order/${o.no}`);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 12, gap: 12 }} style={{ backgroundColor: COLORS.g }} keyboardShouldPersistTaps="handled">
      <Box>
        <Row style={{ gap: 8 }}>
          {(['delivery', 'pickup'] as const).map((m) => (
            <Pressable key={m} onPress={() => { setMethod(m); if (m === 'pickup' && pay !== 'cod' && !settings.wallets[pay]) setPay('cod'); }} style={{ flex: 1, padding: 12, borderRadius: 12, borderWidth: 2, borderColor: method === m ? COLORS.y : COLORS.line, backgroundColor: method === m ? '#fffbeb' : '#fff', alignItems: 'center' }}>
              <Text style={{ fontWeight: '800' }}>{m === 'delivery' ? '🛵 ' : '🏬 '}{t(m)}</Text>
              {m === 'pickup' ? <Text style={{ fontSize: 12, color: COLORS.mut }}>{t('pickupS')}</Text> : null}
            </Pressable>
          ))}
        </Row>
      </Box>
      <Box>
        <Input label={t('name')} value={name} onChangeText={setName} />
        <Input label={t('phone')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        {method === 'delivery' ? (<>
          {addresses.length ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {addresses.map((a) => (
                <Pressable key={a.id} onPress={() => { setAddr(a.address); setLoc(a.lat && a.lng ? { lat: a.lat, lng: a.lng } : null); }} style={{ borderWidth: 1, borderColor: COLORS.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: addr === a.address ? COLORS.y : '#fff' }}>
                  <Text numberOfLines={1} style={{ maxWidth: 200, fontWeight: '600' }}>📍 {a.label || a.address}</Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : null}
          <Input label={t('addr')} value={addr} onChangeText={setAddr} multiline />
          <Btn title={`📍 ${t('gps')}${loc ? ' ✓' : ''}`} kind="light" onPress={getGps} />
          {geoCalc ? <Text style={{ color: geoCalc.ok ? COLORS.ok : COLORS.red, fontWeight: '700' }}>{geoCalc.ok ? `${geoCalc.d.toFixed(1)} km · ${t('fee')}: ${money(geoCalc.fee)}` : t('outRange')}</Text> : null}
          {!settings.geo ? (
            <Row style={{ gap: 8 }}>
              {settings.zones.map((z) => (
                <Pressable key={z.id} onPress={() => setZone(z.id)} style={{ flex: 1, padding: 10, borderRadius: 10, borderWidth: 2, borderColor: zone === z.id ? COLORS.y : COLORS.line, alignItems: 'center' }}>
                  <Text style={{ fontWeight: '700' }}>{z[lang]}</Text><Text style={{ fontSize: 12, color: COLORS.mut }}>{money(z.fee)}</Text>
                </Pressable>
              ))}
            </Row>
          ) : null}
          <Pressable onPress={() => setSave(!save)} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Text style={{ fontSize: 20 }}>{save ? '☑️' : '⬜'}</Text><Text>{t('saveAddr')}</Text></Pressable>
        </>) : null}
        <Input label={t('notes')} value={notes} onChangeText={setNotes} multiline />
      </Box>
      <Box>
        <H>{t('payment')}</H>
        {payOpts.map((w) => (
          <Pressable key={w[0]} onPress={() => setPay(w[0])} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', padding: 10, borderRadius: 10, borderWidth: 2, borderColor: pay === w[0] ? COLORS.y : COLORS.line }}>
            <Text style={{ fontSize: 20 }}>{w[1]}</Text><Text style={{ fontWeight: '700', flex: 1 }}>{lang === 'ar' ? w[3] : w[2]}</Text>
            {pay === w[0] && w[0] !== 'cod' ? <Text style={{ color: COLORS.mut }}>{settings.wallets[w[0]]}</Text> : null}
          </Pressable>
        ))}
      </Box>
      <Box>
        <Row><Text>{t('subtotal')}</Text><Text>{money(subtotal)}</Text></Row>
        <Row><Text>{t('fee')}</Text><Text>{money(fee)}</Text></Row>
        <Row><Text style={{ fontWeight: '900', fontSize: 17 }}>{t('total')}</Text><Text style={{ fontWeight: '900', fontSize: 17 }}>{money(total)}</Text></Row>
      </Box>
      <Err text={err} />
      {bad.length ? (
        <Box style={{ backgroundColor: '#fffbeb', borderColor: '#fde68a' }}>
          <Text style={{ fontWeight: '800' }}>{t('oosList')}</Text>
          {bad.map((n) => <Text key={n}>• {n}</Text>)}
          <Btn title={t('removeContinue')} onPress={() => { cartItems.filter((i) => bad.includes(i.p.n)).forEach((i) => setQty(i.p.id, i.u, 0)); setBad([]); }} />
        </Box>
      ) : null}
      {fail ? (
        <Box style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca' }}>
          <Text style={{ fontWeight: '800' }}>{t('errSend')}</Text>
          <Btn title={`💬 ${t('wa')}`} kind="green" onPress={() => Linking.openURL(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(waText(fail))}`)} />
        </Box>
      ) : null}
      <Btn title={`${t('place')} · ${money(total)}`} kind="yellow" onPress={submit} busy={busy} />
      <View style={{ height: 20 }} />
    </ScrollView>
  );
}
