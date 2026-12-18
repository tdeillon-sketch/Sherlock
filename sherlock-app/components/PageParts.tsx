// ═══════════════════════════════════════════════════════════════
//  PAGE PARTS — what the light pages are made of (Quiz, Testez-vous):
//  parts of text under a thin line instead of cards, one round button, and
//  the disc of a type, which is its figure from the windows of Home.
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, fonts, spacing } from '../constants/theme';
import { typeColor } from '../constants/data';
import { ROOMS } from '../constants/rooms';
import { noArrow } from '../utils/a11y';
import { FigureDisc } from './Figure';

/** One of the nine: its figure on its colour. */
export function TypeDisc({ type, size, style }: { type: number; size: number; style?: StyleProp<ViewStyle> }) {
  return <FigureDisc drawing={ROOMS[type - 1]} color={typeColor(type)} size={size} style={style} />;
}

/** A title and what it says, under a thin line. */
export function Part({ title, text, children, style }: {
  title?: string; text?: string; children?: React.ReactNode; style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.part, style]}>
      {!!title && <Text style={styles.title} accessibilityRole="header">{title}</Text>}
      {!!text && <Text style={styles.text}>{text}</Text>}
      {children}
    </View>
  );
}

/** The round button; `line`: the same without its fill, for what comes second. */
export function Pill({ label, onPress, line = false, disabled = false, style }: {
  label: string; onPress: () => void; line?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={noArrow(label)}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.pill, line && styles.pillLine, disabled && styles.off, pressed && styles.pressed, style]}
    >
      <Text style={[styles.pillText, line && styles.pillTextLine]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  part: { marginTop: spacing.lg, paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.subtle12 },
  title: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 26, color: colors.text, marginBottom: 6 },
  text: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.textSoft },
  pill: {
    alignSelf: 'stretch', minHeight: 50, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 25, backgroundColor: colors.accentStrong,
  },
  pillLine: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.subtle25 },
  pillText: { fontFamily: fonts.sans, fontSize: 16, fontWeight: '700', color: colors.white, textAlign: 'center' },
  pillTextLine: { fontSize: 15, fontWeight: '600', color: colors.text },
  off: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
});
