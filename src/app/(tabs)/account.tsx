import { router } from 'expo-router';
import React from 'react';
import { Alert, Linking, ScrollView, Text, View } from 'react-native';
import { Box, Btn, H, Row } from '../../components/ui';
import { COLORS, HOURS, PHONE, WHATSAPP } from '../../lib/config';
import { rpc } from '../../lib/api';
import { useApp } from '../../lib/state';

export default function Account() {
  const { customer, token, logout, addresses, t, lang, setLang } = useApp();
  const del = () => {
    Alert.alert(t('deleteAcc'), lang === 'ar' ? 'سيتم حذف حسابك وبياناتك نهائياً. هل أنت متأكد؟' : 'Your account and data will be permanently deleted. Are you sure?', [
      { text: lang === 'ar' ? 'إلغاء' : 'Cancel', style: 'cancel' },
      { text: t('deleteAcc'), style: 'destructive', onPress: async () => { try { await rpc('store_cust_delete_account', { p_token: token }); } catch (e) { /* ignore */ } await logout(); } },
    ]);
  };
  return (
    <ScrollView contentContainerStyle={{ padding: 12, gap: 12 }} style={{ backgroundColor: COLORS.g }}>
      {customer ? (
        <Box>
          <H>{customer.name}</H>
          <Text style={{ color: COLORS.mut }}>+{customer.phone}</Text>
          <Btn title={`❤️ ${lang === 'ar' ? 'مفضلتي' : 'Favourites'}`} kind="light" onPress={() => router.push('/favorites')} />
          {addresses.length ? <Text style={{ color: COLORS.mut }}>📍 {addresses.length} {t('saved')}</Text> : null}
          <Btn title={t('logout')} kind="light" onPress={logout} />
        </Box>
      ) : (
        <Box><H>{t('loginNeeded')}</H><Btn title={t('login')} onPress={() => router.push('/login')} /></Box>
      )}
      <Box>
        <Row><Text style={{ fontWeight: '700' }}>{t('hours')}</Text><Text>{HOURS[lang]}</Text></Row>
        <Btn title={`📞 ${t('call')}`} kind="light" onPress={() => Linking.openURL('tel:' + PHONE)} />
        <Btn title={`💬 ${t('wa')}`} kind="green" onPress={() => Linking.openURL('https://wa.me/' + WHATSAPP)} />
      </Box>
      <Box>
        <Btn title={t('lang')} kind="light" onPress={() => { setLang(lang === 'ar' ? 'en' : 'ar'); Alert.alert('', lang === 'ar' ? 'Please restart the app to apply the language.' : 'أعد تشغيل التطبيق لتطبيق اللغة.'); }} />
      </Box>
      {customer ? <Btn title={t('deleteAcc')} kind="red" onPress={del} /> : null}
      <View style={{ height: 20 }} />
    </ScrollView>
  );
}
