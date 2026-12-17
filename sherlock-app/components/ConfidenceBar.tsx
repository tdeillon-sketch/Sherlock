// ═══════════════════════════════════════════════════════════════
//  CONFIDENCE BAR — affiche le score de confiance du résultat
//
//  V3 : le bouton "Préciser" a été retiré (le flow adaptatif gère
//  lui-même la relance). Barre + label uniquement.
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts, spacing } from '../constants/theme';
import { Part } from './PageParts';
import { useT } from '../i18n';

interface Props {
  /** 0..100 */
  confidence: number;
}

export default function ConfidenceBar({ confidence }: Props) {
  const { t } = useT();
  const localizedLabel =
    confidence >= 80 ? t('result.confidenceVeryHigh') :
    confidence >= 60 ? t('result.confidenceHigh') :
    confidence >= 40 ? t('result.confidenceMid') :
                       t('result.confidenceLow');

  return (
    <Part title={t('result.confidenceLabel')}>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.max(4, confidence)}%` }]} />
      </View>
      <Text style={styles.label}>{localizedLabel} · {confidence}%</Text>
    </Part>
  );
}

const styles = StyleSheet.create({
  track: { height: 1, backgroundColor: colors.subtle25, marginTop: spacing.sm },
  fill: { height: 3, marginTop: -1, borderRadius: 1.5, backgroundColor: colors.accent },
  label: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSoft, marginTop: spacing.sm },
});
