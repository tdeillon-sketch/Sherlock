// ═══════════════════════════════════════════════════════════════
//  DEEPEN FLOW — the questions of an optional step (instinct or
//  triptych), opened from a result. One everyday situation per screen,
//  three short answers, one tap: the next question comes by itself.
//  Leaving early goes back to the result, which is already there: nothing
//  to lose, so nothing to confirm.
// ═══════════════════════════════════════════════════════════════

import React, { useEffect, useRef, useState } from 'react';
import { Animated, View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { colors, fonts, spacing } from '../constants/theme';
import type { AgeBand } from '../constants/quiz_v3';
import { deepenPath, type DeepenAnswers, type DeepenGroup, type DeepenKind } from '../constants/deepen';
import { useT } from '../i18n';
import { hapticLight } from '../utils/haptics';
import { focusOn, useFirstFocus } from '../utils/a11y';
import TabScrollView from './TabScrollView';

interface Props {
  kind: DeepenKind;
  band: AgeBand;
  /** Built once by the caller (they are drawn at random). */
  groups: DeepenGroup[];
  onDone: (answers: DeepenAnswers) => void;
  onCancel: () => void;
}

/** Long enough to see the answer tapped, short enough not to wait for it. */
const NEXT_DELAY = 260;

export default function DeepenFlow({ kind, band, groups, onDone, onCancel }: Props) {
  const { t, locale } = useT();
  const [answers, setAnswers] = useState<DeepenAnswers>({});
  const [index, setIndex] = useState(0);
  const path = deepenPath(groups, answers);
  const step = path[index];

  // One tap, one question: what is tapped while the next one comes is ignored.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const fade = useRef(new Animated.Value(1)).current;
  // VoiceOver starts each question from its heading, not from where the
  // last answer was.
  const head = useFirstFocus<React.ComponentRef<typeof View>>();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }).start(({ finished }) => {
      if (finished) focusOn(head.current);
    });
  }, [index]);

  if (!step) return null;
  const { question, keys, center, isExtra } = step;
  const chosen = answers[question.id];
  // Who the questions speak about: 'adulte' is the person answering.
  const about = band === 'enfant' ? 'child' : band === 'adulte-obs' ? 'proche' : 'self';

  const answer = (key: string | null) => {
    if (timer.current) return;
    hapticLight();
    const next = { ...answers, [question.id]: key };
    setAnswers(next);
    timer.current = setTimeout(() => {
      timer.current = null;
      if (index + 1 < deepenPath(groups, next).length) setIndex(index + 1);
      else onDone(next);
    }, NEXT_DELAY);
  };
  const back = () => {
    if (timer.current) return;
    if (index > 0) setIndex(index - 1); else onCancel();
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Pressable
          onPress={back}
          style={styles.topBtn}
          accessibilityRole="button"
          accessibilityLabel={t(index > 0 ? 'deepen.previous' : 'deepen.backToResult')}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <Text style={styles.topBarTitle}>{t(`deepen.${kind}.title`)}</Text>
        {index > 0 ? (
          <Pressable
            onPress={onCancel}
            style={styles.topBtn}
            accessibilityRole="button"
            accessibilityLabel={t('deepen.backToResult')}
          >
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
        ) : <View style={styles.topBtn} />}
      </View>
      <View style={styles.track}>
        {/* What is behind, not what is ahead: an added question never makes it go back. */}
        <View style={[styles.trackFill, { width: `${Math.max(3, (index / path.length) * 100)}%` }]} />
      </View>

      <TabScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fade }}>
          <View ref={head} accessible accessibilityRole="header">
            <Text style={styles.kicker}>
              {center ? `${t(`deepen.triptych.${center}`)} · ` : ''}
              {t('deepen.questionN', { n: index + 1, total: path.length })}
            </Text>
            <Text style={styles.question}>{question.q[locale]}</Text>
            {(isExtra || index === 0) && (
              <Text style={styles.hint}>{t(isExtra ? 'deepen.extraHint' : `deepen.hint.${about}`)}</Text>
            )}
          </View>

          <View style={styles.answers} accessibilityRole="radiogroup">
            {keys.map((key) => {
              const on = chosen === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => answer(key)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={({ pressed }) => [styles.answer, pressed && { opacity: 0.7 }]}
                >
                  <View style={[styles.dot, on && styles.dotOn]}>
                    {on && <Text style={styles.tick}>✓</Text>}
                  </View>
                  <Text style={styles.answerText}>{question.answers[key][locale]}</Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={() => answer(null)}
            accessibilityRole="button"
            accessibilityState={{ selected: chosen === null }}
            style={({ pressed }) => [styles.none, pressed && { opacity: 0.7 }]}
          >
            <Text style={[styles.noneText, chosen === null && styles.noneTextOn]}>{t(`deepen.none.${about}`)}</Text>
          </Pressable>
        </Animated.View>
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
  topBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  backText: { fontFamily: fonts.sans, fontSize: 28, color: colors.text, lineHeight: 32 },
  closeText: { fontFamily: fonts.sans, fontSize: 18, color: colors.textSoft },
  topBarTitle: { fontFamily: fonts.serif, fontSize: 18, color: colors.text },
  track: { height: 1, backgroundColor: colors.subtle25 },
  trackFill: { height: 3, marginTop: -1, backgroundColor: colors.accent },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.xxl },
  kicker: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.accentText },
  question: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 35, color: colors.text, marginTop: spacing.sm },
  hint: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSoft, marginTop: spacing.sm },
  answers: { marginTop: spacing.lg },
  answer: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 76,
    paddingVertical: spacing.md, borderTopWidth: 1, borderTopColor: colors.subtle12,
  },
  dot: {
    width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: colors.textMuted,
  },
  dotOn: { backgroundColor: colors.accentStrong, borderColor: colors.accentStrong },
  tick: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 18, fontWeight: '700', color: colors.white },
  answerText: { flex: 1, fontFamily: fonts.sans, fontSize: 17, lineHeight: 24, color: colors.text },
  none: { minHeight: 52, justifyContent: 'center', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.subtle12 },
  noneText: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.textSoft, textDecorationLine: 'underline' },
  noneTextOn: { color: colors.accentText },
});
