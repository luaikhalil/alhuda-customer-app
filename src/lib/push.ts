import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { rpc } from './api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

// Asks for permission and sends this phone's push token to the server so order updates reach it.
// Needs an EAS project id (set after running "eas init"); silently does nothing until then.
export async function registerPush(sessionToken: string) {
  if (!Device.isDevice) return;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('orders', {
      name: 'Orders', importance: Notifications.AndroidImportance.HIGH, sound: 'default', vibrationPattern: [0, 250, 250, 250], lightColor: '#ffc128',
    });
  }
  const projectId = (Constants.expoConfig as any)?.extra?.eas?.projectId || (Constants as any).easConfig?.projectId;
  if (!projectId) return;
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
  if (status !== 'granted') return;
  const tk = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  await rpc('store_cust_push_register', { p_token: sessionToken, p_push_token: tk, p_platform: Platform.OS });
}
