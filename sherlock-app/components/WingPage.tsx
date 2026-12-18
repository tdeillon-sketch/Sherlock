// ═══════════════════════════════════════════════════════════════
//  WING PAGE — Page finale qui détermine l'aile du type dominant.
//  Réutilise LikertSliderPage avec 2 items (une par aile adjacente).
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts, spacing } from '../constants/theme';
import type { AgeBand, EnneaType } from '../constants/quiz_v3';
import LikertSliderPage from './LikertSliderPage';
import { useT } from '../i18n';

interface Props {
  /** Where VoiceOver starts on this page. */
  head?: React.Ref<React.ComponentRef<typeof Text>>;
  stmtIds: string[];
  responses: Record<string, number>;
  ageBand: AgeBand;
  topType: EnneaType;
  wings: [EnneaType, EnneaType];
  onChange: (stmtId: string, value: number) => void;
}

export default function WingPage({
  head, stmtIds, responses, ageBand, topType, wings, onChange,
}: Props) {
  const { t } = useT();
  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        <Text ref={head} style={styles.bannerLabel}>{t('quiz.wingPhaseLabel')}</Text>
        <Text style={styles.bannerTitle}>
          {t('quiz.wingTitle', { topType })}
        </Text>
        <Text style={styles.bannerHint}>
          {t('quiz.wingHint', { topType, w1: wings[0], w2: wings[1] })}
        </Text>
      </View>

      <LikertSliderPage
        stmtIds={stmtIds}
        responses={responses}
        ageBand={ageBand}
        onChange={onChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: spacing.sm },
  banner: { paddingHorizontal: spacing.sm, marginBottom: spacing.sm },
  bannerLabel: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.accentText, marginBottom: spacing.xs },
  bannerTitle: { fontFamily: fonts.serif, fontSize: 22, lineHeight: 30, color: colors.text, marginBottom: spacing.xs },
  bannerHint: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSoft },
});
