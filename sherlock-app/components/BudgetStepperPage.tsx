// ═══════════════════════════════════════════════════════════════
//  BUDGET STEPPER PAGE
//  N affirmations, chacune avec un stepper [-]/val/[+]
//  Contrainte : Σ|valeurs| = budget total (10 ou 6)
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, fonts, spacing } from '../constants/theme';
import type { AgeBand } from '../constants/quiz_v3';
import { findStmt } from '../constants/quiz_v3';
import { useT, getStmtText } from '../i18n';
import { hapticSelection } from '../utils/haptics';

interface Props {
  stmtIds: string[];
  responses: Record<string, number>;
  budget: number;
  ageBand: AgeBand;
  onChange: (stmtId: string, value: number) => void;
  subtitle?: string;
  hint?: string;
  isFinal?: boolean;  // enables slightly different min/max range
}

export default function BudgetStepperPage({
  stmtIds,
  responses,
  budget,
  ageBand,
  onChange,
  subtitle,
  hint,
  isFinal = false,
}: Props) {
  const MIN = isFinal ? -2 : -3;
  const MAX = isFinal ? 6 : 5;
  const { t, locale } = useT();

  const used = stmtIds.reduce((s, id) => s + Math.abs(responses[id] ?? 0), 0);
  const remaining = Math.max(0, budget - used);
  const meterColor =
    used === budget ? colors.success :
    used > budget   ? colors.error   :
                       colors.accent;

  return (
    <View style={styles.container}>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      {hint && <Text style={styles.hint}>{hint}</Text>}

      <View style={styles.meter}>
        <Text style={styles.meterLabel}>{t('quiz.budgetUsed')}</Text>
        <Text style={[styles.meterValue, { color: meterColor }]}>
          {used} / {budget}
        </Text>
      </View>

      {/* Explicit remaining-points feedback (why "Next" stays disabled). */}
      <Text style={[styles.budgetStatus, { color: remaining === 0 ? colors.success : colors.accentText }]}>
        {remaining > 0 ? t('quiz.budgetRemaining', { n: remaining }) : t('quiz.budgetReady')}
      </Text>

      {stmtIds.map((sid) => {
        const stmt = findStmt(sid, ageBand);
        if (!stmt) return null;
        const v = responses[sid] ?? 0;
        const label = getStmtText(stmt as any, locale);
        // Decide button disabled state based on whether click moves away from 0 (costs budget)
        const tryIncrement = (delta: number) => {
          const newV = v + delta;
          if (newV < MIN || newV > MAX) return;
          const absDelta = Math.abs(newV) - Math.abs(v);
          if (absDelta > 0 && used >= budget) return;
          hapticSelection();
          onChange(sid, newV);
        };
        const canMinus = v > MIN && !(Math.abs(v - 1) > Math.abs(v) && used >= budget);
        const canPlus = v < MAX && !(Math.abs(v + 1) > Math.abs(v) && used >= budget);
        return (
          <View key={sid} style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.stepper}>
              <Pressable
                onPress={() => tryIncrement(-1)}
                disabled={!canMinus}
                accessibilityRole="button"
                accessibilityLabel={`−1. ${label}. ${v}`}
                accessibilityState={{ disabled: !canMinus }}
                hitSlop={{ top: 6, bottom: 6, left: 8, right: 2 }}
                style={({ pressed }) => [
                  styles.stepBtn,
                  !canMinus && styles.stepBtnDisabled,
                  pressed && canMinus && styles.stepBtnPressed,
                ]}
              >
                <Text style={styles.stepBtnText}>−</Text>
              </Pressable>
              <Text style={[
                styles.val,
                v > 0 && styles.valPos,
                v < 0 && styles.valNeg,
              ]}>
                {v > 0 ? `+${v}` : v}
              </Text>
              <Pressable
                onPress={() => tryIncrement(1)}
                disabled={!canPlus}
                accessibilityRole="button"
                accessibilityLabel={`+1. ${label}. ${v}`}
                accessibilityState={{ disabled: !canPlus }}
                hitSlop={{ top: 6, bottom: 6, left: 2, right: 8 }}
                style={({ pressed }) => [
                  styles.stepBtn,
                  !canPlus && styles.stepBtnDisabled,
                  pressed && canPlus && styles.stepBtnPressed,
                ]}
              >
                <Text style={styles.stepBtnText}>+</Text>
              </Pressable>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.sm, paddingVertical: spacing.sm },

  subtitle: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 28, color: colors.text, marginBottom: spacing.xs },
  hint: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSoft, marginBottom: spacing.md },

  meter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 2 },
  meterLabel: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSoft },
  meterValue: {
    fontFamily: fonts.serif, fontSize: 22, fontWeight: '700',
  },
  budgetStatus: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, fontWeight: '600', marginBottom: spacing.md },

  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.subtle12, paddingVertical: spacing.md,
  },
  label: { flex: 1, fontFamily: fonts.serif, fontSize: 16, lineHeight: 23, color: colors.text },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 24, padding: 3, borderWidth: 1, borderColor: colors.subtle12 },
  stepBtn: {
    width: 34, height: 34, borderRadius: 17,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  stepBtnPressed: { backgroundColor: colors.accent },
  stepBtnDisabled: { opacity: 0.3 },
  stepBtnText: {
    fontFamily: fonts.sans, fontSize: 20, fontWeight: '700',
    color: colors.text, lineHeight: 22,
  },
  val: {
    minWidth: 36, textAlign: 'center',
    fontFamily: fonts.serif, fontSize: 18, fontWeight: '700',
    color: colors.text,
  },
  valPos: { color: colors.success },
  valNeg: { color: colors.error },
});
