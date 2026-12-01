// ═══════════════════════════════════════════════════════════════
//  DETECTIVE RULES — "Trois règles du détective"
//
//  A small card with the three rules (no label, no excuse, let an
//  adult answer). Shown on the first page of the child test (folded,
//  so the first questions stay in view on a small phone) and at the
//  top of the family map (open, with a link to the "Un proche" path).
//  Rule 3 names the "Un proche" choice only once it exists (level 2).
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { colors, fonts, spacing, radius } from '../constants/theme';
import { useT } from '../i18n';
import { hapticLight, hapticSelection } from '../utils/haptics';
import { useUnlocked } from '../constants/levels';

const RULES = ['r1', 'r2', 'r3'] as const;
const NUM_WIDTH = 14;

interface Props {
  /** Folded to its title row until tapped. */
  collapsible?: boolean;
  /** When given, shows the "let someone close answer" link under rule 3. */
  onCtaPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export default function DetectiveRules({ collapsible = false, onCtaPress, style }: Props) {
  const { t } = useT();
  const [open, setOpen] = useState(!collapsible);
  const title = t('detectiveRules.title');
  const cta = t('detectiveRules.r3Cta');
  const procheOpen = useUnlocked('proche');
  const ruleText = (k: (typeof RULES)[number]) => (k === 'r3'
    ? (procheOpen ? `${t('detectiveRules.r3Rule')} ${t('detectiveRules.r3How')}` : t('detectiveRules.r3Rule'))
    : t(`detectiveRules.${k}`));

  return (
    <View style={[styles.card, collapsible && styles.cardCollapsible, style]}>
      {collapsible ? (
        <Pressable
          onPress={() => { hapticSelection(); setOpen((o) => !o); }}
          accessibilityRole="button"
          accessibilityLabel={title}
          accessibilityState={{ expanded: open }}
          style={({ pressed }) => [styles.head, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.title}>{title}</Text>
          <Text style={[styles.chevron, open && styles.chevronOpen]}>›</Text>
        </Pressable>
      ) : (
        <Text style={styles.title} accessibilityRole="header">{title}</Text>
      )}

      {open && (
        <View style={[styles.list, collapsible && styles.listCollapsible]}>
          {RULES.map((k, i) => {
            const rule = ruleText(k);
            return (
              <View key={k} style={styles.row} accessible accessibilityLabel={`${i + 1}. ${rule}`}>
                <Text style={styles.num}>{i + 1}</Text>
                <Text style={styles.text}>{rule}</Text>
              </View>
            );
          })}
          {onCtaPress && procheOpen && (
            <Pressable
              onPress={() => { hapticLight(); onCtaPress(); }}
              accessibilityRole="button"
              accessibilityLabel={cta.replace(/\s*→\s*$/, '')}
              style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.ctaText}>{cta}</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.md,
  },
  cardCollapsible: { paddingVertical: spacing.xs },
  head: {
    minHeight: 44, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', gap: spacing.sm,
  },
  title: { flexShrink: 1, fontFamily: fonts.serif, fontSize: 16, color: colors.text },
  chevron: { fontFamily: fonts.sans, fontSize: 22, lineHeight: 24, color: colors.accentText },
  chevronOpen: { transform: [{ rotate: '90deg' }] },

  list: { gap: spacing.sm, marginTop: spacing.sm },
  listCollapsible: { marginTop: 0, paddingBottom: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  num: {
    width: NUM_WIDTH, fontFamily: fonts.serif, fontSize: 15, lineHeight: 20,
    fontWeight: '700', color: colors.accentText,
  },
  text: { flex: 1, fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: colors.textSoft },

  cta: {
    alignSelf: 'flex-start', marginLeft: NUM_WIDTH + spacing.sm,
    minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.accent, borderRadius: radius.full,
  },
  ctaText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.accentText },
});
