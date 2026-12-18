// ═══════════════════════════════════════════════════════════════
//  DEEPEN FLOW — the questions of an optional step (instinct or
//  triptych), opened from a result. Three sentences per question: tap the
//  closest one, then the second. Leaving early goes back to the result,
//  which is already there: nothing to lose, so nothing to confirm.
// ═══════════════════════════════════════════════════════════════

import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { colors, fonts, spacing, radius } from '../constants/theme';
import { findStmt, type AgeBand } from '../constants/quiz_v3';
import { findInstinctStmt } from '../constants/instinctStatements';
import { isRoundDone, togglePick, type DeepenKind, type DeepenRound } from '../constants/deepen';
import { useT, getStmtText } from '../i18n';
import { hapticLight } from '../utils/haptics';
import TabScrollView from './TabScrollView';

interface Props {
  kind: DeepenKind;
  band: AgeBand;
  /** Built once by the caller (they are drawn at random). */
  initialRounds: DeepenRound[];
  onDone: (rounds: DeepenRound[]) => void;
  onCancel: () => void;
}

export default function DeepenFlow({ kind, band, initialRounds, onDone, onCancel }: Props) {
  const { t, locale } = useT();
  const [rounds, setRounds] = useState(initialRounds);
  const [index, setIndex] = useState(0);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useEffect(() => { scrollRef.current?.scrollTo({ y: 0, animated: false }); }, [index]);

  const round = rounds[index];
  if (!round) return null;
  const last = index === rounds.length - 1;
  const done = isRoundDone(round);
  // Who the sentences speak about: 'adulte' is the person answering.
  const about = band === 'enfant' ? 'child' : band === 'adulte-obs' ? 'proche' : 'self';

  const pick = (id: string) => {
    hapticLight();
    setRounds((prev) => prev.map((r, i) => (i === index ? togglePick(r, id) : r)));
  };
  const textOf = (id: string) => {
    const stmt = kind === 'instinct' ? findInstinctStmt(id, band) : findStmt(id, band);
    return stmt ? getStmtText(stmt, locale) : '';
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable
          onPress={onCancel}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel={t('deepen.backToResult')}
        >
          <Text style={styles.backBtnText}>‹</Text>
        </Pressable>
        <Text style={styles.topBarTitle}>{t(`deepen.${kind}.title`)}</Text>
        <View style={styles.backBtn} />
      </View>
      <View style={styles.track}>
        <View style={[styles.trackFill, { width: `${((index + 1) / rounds.length) * 100}%` }]} />
      </View>
      <Text style={styles.caption}>{t('deepen.questionN', { n: index + 1, total: rounds.length })}</Text>

      <TabScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.prompt} accessibilityRole="header">{t(`deepen.prompt.${about}`)}</Text>
        <Text style={styles.hint}>{t('deepen.promptHint')}</Text>

        {round.options.map((o) => {
          const rank = round.picks.indexOf(o.id);      // 0, 1, or -1
          const text = textOf(o.id);
          return (
            <Pressable
              key={o.id}
              onPress={() => pick(o.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: rank >= 0 }}
              accessibilityLabel={rank >= 0 ? `${text}. ${t('deepen.rankA11y', { n: rank + 1 })}` : text}
              style={({ pressed }) => [
                styles.option,
                rank === 0 && styles.optionFirst,
                rank === 1 && styles.optionSecond,
                pressed && { opacity: 0.85 },
              ]}
            >
              <View style={[styles.rank, rank === 0 && styles.rankFirst, rank === 1 && styles.rankSecond]}>
                <Text style={styles.rankText}>{rank >= 0 ? rank + 1 : ''}</Text>
              </View>
              <Text style={styles.optionText}>{text}</Text>
            </Pressable>
          );
        })}

        <View style={styles.navRow}>
          {index > 0 ? (
            <Pressable
              onPress={() => setIndex(index - 1)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.navBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.navGhostText}>← {t('common.previous')}</Text>
            </Pressable>
          ) : <View />}
          <Pressable
            onPress={() => { hapticLight(); if (last) onDone(rounds); else setIndex(index + 1); }}
            disabled={!done}
            accessibilityRole="button"
            accessibilityState={{ disabled: !done }}
            style={({ pressed }) => [styles.navBtn, styles.navPrimary, !done && { opacity: 0.4 }, pressed && done && { opacity: 0.85 }]}
          >
            <Text style={styles.navPrimaryText}>{last ? t(`deepen.${kind}.see`) : t('deepen.next')}</Text>
          </Pressable>
        </View>
      </TabScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: spacing.xxl + spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.sm,
  },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  backBtnText: { fontFamily: fonts.sans, fontSize: 28, color: colors.text, lineHeight: 32 },
  topBarTitle: { fontFamily: fonts.serif, fontSize: 18, color: colors.text },
  track: { height: 3, backgroundColor: colors.border },
  trackFill: { height: 3, backgroundColor: colors.accent },
  caption: {
    fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted,
    textAlign: 'center', marginTop: spacing.sm,
  },
  content: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.sm },
  prompt: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 27, color: colors.text, marginTop: spacing.sm },
  hint: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textMuted, marginBottom: spacing.sm },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 76,
    padding: spacing.md, borderRadius: radius.md,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  optionFirst: { borderColor: colors.accent, backgroundColor: colors.accentFill },
  optionSecond: { borderColor: colors.accentMedium, backgroundColor: colors.accentSoft },
  rank: {
    width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: colors.textDim,
  },
  rankFirst: { backgroundColor: colors.accentStrong, borderColor: colors.accentStrong },
  rankSecond: { borderColor: colors.accentText },
  rankText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '700', color: colors.white },
  optionText: { flex: 1, fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.text },
  // Wraps when the text is set large: both buttons stay whole.
  navRow: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center',
    gap: spacing.sm, marginTop: spacing.md,
  },
  navBtn: { paddingVertical: 12, paddingHorizontal: spacing.md, borderRadius: radius.full, minHeight: 44, justifyContent: 'center' },
  navPrimary: { backgroundColor: colors.accentStrong, paddingHorizontal: spacing.lg },
  navPrimaryText: { fontFamily: fonts.sans, fontSize: 15, fontWeight: '700', color: colors.white },
  navGhostText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textSoft },
});
