import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Btn, Err, Input } from '../components/ui';
import { COLORS } from '../lib/config';
import { useApp } from '../lib/state';

export default function Login() {
  const { login, register, t, lang } = useApp();
  const [reg, setReg] = useState(false);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setErr(null);
    if (phone.replace(/\D/g, '').length < 9) return setErr(lang === 'ar' ? 'أدخل رقم جوال صحيح' : 'Enter a valid mobile number');
    if (pass.length < 6) return setErr(lang === 'ar' ? 'كلمة المرور 6 أحرف على الأقل' : 'Password must be at least 6 characters');
    if (reg && name.trim().length < 2) return setErr(lang === 'ar' ? 'أدخل اسمك' : 'Enter your name');
    setBusy(true);
    const e = reg ? await register(phone, name.trim(), pass) : await login(phone, pass);
    setBusy(false);
    if (!e) return router.canGoBack() ? router.back() : router.replace('/(tabs)');
    setErr(e === 'auth' ? t('wrongAuth') : e === 'exists' ? (lang === 'ar' ? 'هذا الرقم مسجّل — سجّل الدخول' : 'Number already registered — log in') : lang === 'ar' ? 'تعذّر الاتصال، حاول مرة أخرى' : 'Connection problem, try again');
  };
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }} keyboardShouldPersistTaps="handled">
      <Text style={{ fontSize: 22, fontWeight: '900', color: COLORS.ink }}>{reg ? t('register') : t('login')}</Text>
      <Input label={t('phone')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="7XXXXXXXX" />
      {reg ? <Input label={t('name')} value={name} onChangeText={setName} /> : null}
      <Input label={t('password')} value={pass} onChangeText={setPass} secureTextEntry />
      <Err text={err} />
      <Btn title={reg ? t('register') : t('login')} onPress={go} busy={busy} />
      <View style={{ alignItems: 'center' }}>
        <Text onPress={() => { setReg(!reg); setErr(null); }} style={{ color: '#2b4cff', fontWeight: '700', padding: 8 }}>
          {reg ? t('login') : t('register')}
        </Text>
      </View>
    </ScrollView>
  );
}
