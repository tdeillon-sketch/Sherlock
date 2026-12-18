// ═══════════════════════════════════════════════════════════════
//  ADAPTIVE QUESTION — DISPATCHER (v3)
//  Route selon le kind de la Page courante :
//   - likert → LikertSliderPage
//   - budget / final → BudgetStepperPage
//   - wing   → WingPage
//   - grid   → GridPage (2D compass)
// ═══════════════════════════════════════════════════════════════

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts, spacing } from '../constants/theme';
import type { AgeBand } from '../constants/quiz_v3';
import type { Page } from '../hooks/useAdaptiveQuiz';
import LikertSliderPage from './LikertSliderPage';
import BudgetStepperPage from './BudgetStepperPage';
import WingPage from './WingPage';
import GridPage from './GridPage';
import { useT } from '../i18n';
import { focusOn } from '../utils/a11y';

interface Props {
  page: Page;
  pageIndex: number;
  ageBand: AgeBand;
  onChange: (stmtId: string, value: number) => void;
  // Grid page only (the second opinion never shows one)
  onGridChange?: (x: number, y: number) => void;
  onGridSkip?: () => void;
  onGridDragChange?: (dragging: boolean) => void;
}

export default function AdaptiveQuestion({
  page, pageIndex, ageBand, onChange, onGridChange, onGridSkip, onGridDragChange,
}: Props) {
  const { t } = useT();

  // Each page after the first is read from its top: the focus would stay on
  // "Next page", and a second tap would skip the page unread.
  const head = useRef<React.ComponentRef<typeof Text>>(null);
  const opening = useRef(pageIndex === 0);
  useEffect(() => {
    if (opening.current) { opening.current = false; return; }
    const id = setTimeout(() => focusOn(head.current), 100);
    return () => clearTimeout(id);
  }, [pageIndex]);

  if (page.kind === 'likert') {
    const n = pageIndex + 1;
    // The statements have no pronoun: the instructions say who they describe
    // (you, your child, your loved one) on every page.
    const who = ageBand === 'enfant' ? 'Child' : ageBand === 'adulte-obs' ? 'Proche' : '';
    const subtitle = n === 1 ? t(`quiz.likertSubtitle1${who}`) : t(`quiz.likertSubtitleN${who}`);
    const hint = t(`quiz.likertHint${who}`);
    return (
      <View style={styles.wrap}>
        <Text ref={head} style={styles.phaseLabel}>{t('quiz.pageN', { n })} · {t('quiz.likertPhase')}</Text>
        <LikertSliderPage
          stmtIds={page.stmtIds}
          responses={page.responses}
          ageBand={ageBand}
          onChange={onChange}
          subtitle={subtitle}
          hint={hint}
        />
      </View>
    );
  }

  if (page.kind === 'budget') {
    return (
      <View style={styles.wrap}>
        <Text ref={head} style={styles.phaseLabel}>{t('quiz.pageN', { n: pageIndex + 1 })} · {t('quiz.budgetPhase')}</Text>
        <BudgetStepperPage
          stmtIds={page.stmtIds}
          responses={page.responses}
          budget={page.budget}
          ageBand={ageBand}
          onChange={onChange}
          subtitle={t('quiz.budgetSubtitle')}
          hint={t('quiz.budgetHint')}
        />
      </View>
    );
  }

  if (page.kind === 'final') {
    return (
      <View style={styles.wrap}>
        <Text ref={head} style={styles.phaseLabel}>{t('quiz.pageN', { n: pageIndex + 1 })} · {t('quiz.finalPhase')}</Text>
        <BudgetStepperPage
          stmtIds={page.stmtIds}
          responses={page.responses}
          budget={page.budget}
          ageBand={ageBand}
          onChange={onChange}
          isFinal
          subtitle={t('quiz.finalSubtitle')}
          hint={t('quiz.finalHint')}
        />
      </View>
    );
  }

  if (page.kind === 'grid') {
    return (
      <View style={styles.wrap}>
        <Text ref={head} style={styles.phaseLabel}>{t('quiz.pageN', { n: pageIndex + 1 })} · {t('quizGrid.phase')}</Text>
        <GridPage
          key={pageIndex}
          ageBand={ageBand}
          point={page.point}
          skipped={page.skipped}
          onChange={(x, y) => onGridChange?.(x, y)}
          onSkip={() => onGridSkip?.()}
          onDragChange={onGridDragChange}
        />
      </View>
    );
  }

  if (page.kind === 'wing') {
    return (
      <WingPage
        head={head}
        stmtIds={page.stmtIds}
        responses={page.responses}
        ageBand={ageBand}
        topType={page.topType}
        wings={page.wings}
        onChange={onChange}
      />
    );
  }

  return null;
}

const styles = StyleSheet.create({
  wrap: { paddingVertical: spacing.sm },
  phaseLabel: {
    fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.accentText,
    paddingHorizontal: spacing.sm, marginBottom: 2,
  },
});
