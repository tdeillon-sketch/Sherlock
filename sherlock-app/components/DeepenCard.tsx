// ═══════════════════════════════════════════════════════════════
//  DEEPEN CARD — on a result: the two optional steps (instinct, then
//  triptych), each with its questions to start or its answer once done.
//  The result above stands on its own: this card says so first.
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, fonts, spacing, radius } from '../constants/theme';
import { typeColor } from '../constants/data';
import { triptychKey, type DeepenKind, type Deepening } from '../constants/deepen';
import { instinctName, subtypeSheet } from '../constants/instincts';
import { triptychSheet } from '../constants/triptychs';
import { useT } from '../i18n';
import { Part } from './PageParts';

interface Props {
  topType: number;
  /** A result that hesitates between two types: the second one. */
  secondLead: number | null;
  deep: Deepening | null;
  /** A child's result gets its own caution. */
  isChild: boolean;
  onStart: (kind: DeepenKind) => void;
  /** Opens the sheet (the instinct can be read with another type). */
  onOpen: (kind: DeepenKind, type?: number) => void;
}

export default function DeepenCard({ topType, secondLead, deep, isChild, onStart, onOpen }: Props) {
  const { t, locale } = useT();
  const instincts = deep?.instincts;
  const triptych = deep?.triptych;
  const subtype = instincts ? subtypeSheet(topType, instincts[0], locale) : null;
  const sheet = triptych ? triptychSheet(triptychKey(triptych), locale) : null;
  const soft = deep?.triptychSoft ?? [];

  const invite = (kind: DeepenKind) => (
    <Pressable
      onPress={() => onStart(kind)}
      accessibilityRole="button"
      accessibilityLabel={`${t(`deepen.${kind}.title`)}. ${t(`deepen.${kind}.desc`)}`}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{t(`deepen.${kind}.title`)}</Text>
        <Text style={styles.rowDesc}>{t(`deepen.${kind}.desc`)}</Text>
      </View>
      <Text style={styles.arrow}>→</Text>
    </Pressable>
  );
  const links = (kind: DeepenKind) => (
    <View style={styles.links}>
      <Pressable
        onPress={() => onOpen(kind)}
        accessibilityRole="link"
        accessibilityLabel={`${t('deepen.readSheet')}. ${t(`deepen.${kind}.title`)}`}
        style={styles.link}
      >
        <Text style={styles.linkText}>{t('deepen.readSheet')}  →</Text>
      </Pressable>
      {kind === 'instinct' && secondLead != null && (
        <Pressable
          onPress={() => onOpen(kind, secondLead)}
          accessibilityRole="link"
          accessibilityLabel={t('deepen.instinct.withLead', { n: secondLead })}
          style={styles.link}
        >
          <Text style={styles.linkText}>{t('deepen.instinct.withLead', { n: secondLead })}  →</Text>
        </Pressable>
      )}
      <Pressable
        onPress={() => onStart(kind)}
        accessibilityRole="button"
        accessibilityLabel={`${t('deepen.redo')}. ${t(`deepen.${kind}.title`)}`}
        style={styles.link}
      >
        <Text style={styles.redoText}>{t('deepen.redo')}</Text>
      </Pressable>
    </View>
  );

  return (
    <Part title={t('deepen.cardTitle')} text={t(isChild ? 'deepen.cardBodyChild' : 'deepen.cardBody')}>
      {/* Two leads: say which one the steps start from. */}
      {secondLead != null && <Text style={styles.note}>{t('deepen.fromLead', { n: topType })}</Text>}
      {deep?.instinctEven && <Text style={styles.note}>{t('deepen.instinct.even')}</Text>}
      {deep?.triptychEven && <Text style={styles.note}>{t('deepen.triptych.even')}</Text>}

      {instincts && subtype ? (
        <View style={styles.done}>
          <Text style={styles.kicker}>{t('deepen.instinct.kicker')} · {t('result.type')} {topType}</Text>
          <Text style={styles.doneTitle}>{instinctName(instincts[0], locale)}</Text>
          <Text style={styles.doneName}>{subtype.name}</Text>
          <Text style={styles.doneText}>{subtype.short}</Text>
          {deep?.instinctClose && (
            <Text style={styles.note}>{t('deepen.instinct.close', { b: instinctName(instincts[1], locale) })}</Text>
          )}
          {links('instinct')}
        </View>
      ) : invite('instinct')}

      {triptych && sheet ? (
        <View style={styles.done}>
          <Text style={styles.kicker}>{t('deepen.triptych.kicker')}</Text>
          <View style={styles.badges} accessible accessibilityLabel={`${t('deepen.triptych.kicker')} : ${triptych.join(', ')}`}>
            {triptych.map((n, i) => (
              <View key={n} style={[styles.badge, i === 0 && styles.badgeLead, { backgroundColor: typeColor(n) }]}>
                <Text style={[styles.badgeNum, i === 0 && styles.badgeNumLead]}>{n}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.doneName}>{sheet.name}</Text>
          <Text style={styles.doneText}>{sheet.short}</Text>
          {soft.length > 0 && (
            <Text style={styles.note}>
              {soft.length > 1
                ? t('deepen.triptych.softBoth', { a: soft[0], b: soft[1] })
                : t('deepen.triptych.soft', { a: soft[0] })}
            </Text>
          )}
          {links('triptych')}
        </View>
      ) : invite('triptych')}
    </Part>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md,
    paddingVertical: 12, paddingHorizontal: spacing.md, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.subtle25,
  },
  rowTitle: { fontFamily: fonts.serif, fontSize: 17, lineHeight: 24, color: colors.text },
  rowDesc: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSoft },
  arrow: { fontFamily: fonts.sans, fontSize: 20, color: colors.accentText },
  done: { marginTop: spacing.md, gap: 4 },
  kicker: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.accentText },
  doneTitle: { fontFamily: fonts.serif, fontSize: 22, color: colors.text },
  doneName: { fontFamily: fonts.serifItalic, fontSize: 16, color: colors.textSoft },
  doneText: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.textSoft, marginTop: 4 },
  note: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSoft, marginTop: 4 },
  badges: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginVertical: spacing.xs },
  badge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  badgeLead: { width: 48, height: 48, borderRadius: 24 },
  badgeNum: { fontFamily: fonts.serif, fontSize: 17, color: colors.white },
  badgeNumLead: { fontSize: 23 },
  links: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.lg },
  link: { minHeight: 44, justifyContent: 'center' },
  linkText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.accentText },
  redoText: { fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted, textDecorationLine: 'underline' },
});
