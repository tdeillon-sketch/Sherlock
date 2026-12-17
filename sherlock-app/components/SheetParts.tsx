// Shared pieces of the two "go further" sheets (instincts, triptych), and the
// row that leads to them.
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { colors, fonts, spacing, radius } from '../constants/theme';
import { typeColor } from '../constants/data';
import { useT } from '../i18n';

export function SheetTopBar({ title }: { title: string }) {
  const { t } = useT();
  return (
    <View style={styles.topBar}>
      <Pressable
        onPress={() => router.back()}
        style={styles.backBtn}
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
      >
        <Text style={styles.backBtnText} maxFontSizeMultiplier={1.3}>‹</Text>
      </Pressable>
      <Text style={styles.topBarTitle} numberOfLines={1} maxFontSizeMultiplier={1.3}>{title}</Text>
      <View style={styles.backBtn} />
    </View>
  );
}

/** A type as a round button: filled when chosen, outlined otherwise. */
export function TypeDot({ type, selected, label, onPress }: {
  type: number; selected: boolean; label: string; onPress: () => void;
}) {
  const color = typeColor(type);
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.dot, { borderColor: color }, selected && { backgroundColor: color }, pressed && { opacity: 0.7 },
      ]}
    >
      <Text style={[styles.dotText, !selected && { color: colors.textSoft }]} maxFontSizeMultiplier={1.3}>{type}</Text>
    </Pressable>
  );
}

export function SheetBlock({ label, text, accent = false }: { label: string; text: string; accent?: boolean }) {
  return (
    <View style={[styles.block, accent && styles.blockAccent]}>
      <Text style={styles.blockLabel}>{label}</Text>
      <Text style={styles.blockText}>{text}</Text>
    </View>
  );
}

export function DeeperLink({ title, value, onPress }: { title: string; value: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={`${title}. ${value}`}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
      <Text style={styles.rowArrow}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm,
    padding: spacing.md, borderRadius: radius.md,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  rowTitle: { fontFamily: fonts.sans, fontSize: 15, fontWeight: '700', color: colors.text },
  rowValue: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: colors.textSoft, marginTop: 2 },
  rowArrow: { fontFamily: fonts.sans, fontSize: 24, color: colors.accentText },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: spacing.xxl + spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.sm,
  },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  backBtnText: { fontFamily: fonts.sans, fontSize: 28, color: colors.text, lineHeight: 32 },
  topBarTitle: { fontFamily: fonts.serif, fontSize: 18, color: colors.text },
  dot: {
    width: 44, height: 44, borderRadius: 22, borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  dotText: { fontFamily: fonts.serif, fontSize: 19, color: colors.white },
  block: {
    backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border, gap: 4,
  },
  blockAccent: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  blockLabel: {
    fontFamily: fonts.sans, fontSize: 11, fontWeight: '700', letterSpacing: 1,
    textTransform: 'uppercase', color: colors.accentText,
  },
  blockText: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22, color: colors.textSoft },
});
