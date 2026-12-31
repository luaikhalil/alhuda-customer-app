import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { COLORS } from '../lib/config';

export const Btn = ({ title, onPress, kind = 'dark', disabled, busy, style }: { title: string; onPress: () => void; kind?: 'dark' | 'yellow' | 'light' | 'green' | 'red'; disabled?: boolean; busy?: boolean; style?: ViewStyle }) => {
  const bg = { dark: COLORS.ink, yellow: COLORS.y, light: '#fff', green: '#16a34a', red: '#fee2e2' }[kind];
  const fg = { dark: COLORS.y, yellow: COLORS.ink, light: COLORS.ink, green: '#fff', red: '#b91c1c' }[kind];
  return (
    <Pressable onPress={onPress} disabled={disabled || busy} style={[s.btn, { backgroundColor: bg, opacity: disabled ? 0.45 : 1, borderWidth: kind === 'light' ? 1 : 0, borderColor: COLORS.line }, style]}>
      {busy ? <ActivityIndicator color={fg} /> : <Text style={[s.btnT, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
};

export const Input = (p: TextInputProps & { label?: string }) => (
  <View style={{ gap: 4 }}>
    {p.label ? <Text style={s.label}>{p.label}</Text> : null}
    <TextInput placeholderTextColor="#9ca3af" {...p} style={[s.input, { textAlign: 'auto' }, p.multiline ? { height: 70, textAlignVertical: 'top' } : null, p.style]} />
  </View>
);

export const Box = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => <View style={[s.box, style]}>{children}</View>;
export const H = ({ children }: { children: React.ReactNode }) => <Text style={s.h}>{children}</Text>;
export const Err = ({ text }: { text?: string | null }) => (text ? <Text style={s.err}>{text}</Text> : null);
export const Row = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, style]}>{children}</View>;

export const s = StyleSheet.create({
  btn: { minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  btnT: { fontSize: 16, fontWeight: '800' },
  label: { fontSize: 13, color: COLORS.mut, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: COLORS.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, backgroundColor: '#fff', color: COLORS.ink },
  box: { backgroundColor: '#fff', borderRadius: 14, padding: 14, gap: 10, borderWidth: 1, borderColor: COLORS.line },
  h: { fontSize: 20, fontWeight: '800', color: COLORS.ink },
  err: { color: COLORS.red, fontWeight: '600' },
});
