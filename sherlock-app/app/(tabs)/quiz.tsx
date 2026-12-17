import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet,
  useWindowDimensions, TextInput, Alert, Animated, AccessibilityInfo,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { colors, fonts, spacing, radius } from '../../constants/theme';
import { TYPES, typeColor } from '../../constants/data';
import { useAdaptiveQuiz, isTwoTracks } from '../../hooks/useAdaptiveQuiz';
import type { SecondOpinionResult } from '../../hooks/useAdaptiveQuiz';
import { trackScreen } from '../../constants/firebase';
import SegmentBar from '../../components/SegmentBar';
import AdaptiveQuestion from '../../components/AdaptiveQuestion';
import QuizResult from '../../components/QuizResult';
import ConfidenceBar from '../../components/ConfidenceBar';
import { auth, saveQuizResult, saveDeepening, getUserData, isAnonymousUser, type ChildProfile } from '../../constants/firebase';
import DeepenFlow from '../../components/DeepenFlow';
import DeepenCard from '../../components/DeepenCard';
import { instinctName } from '../../constants/instincts';
import {
  buildInstinctRounds, buildTriptychRounds, scoreInstincts, scoreTriptych,
  type DeepenKind, type DeepenRound, type Deepening,
} from '../../constants/deepen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AdaptiveResult } from '../../hooks/useAdaptiveQuiz';
import { TYPES as TYPES_V3 } from '../../constants/quiz_v3';
import type { QuizSubject, EnneaType } from '../../constants/quiz_v3';
import { useT, getTypeText } from '../../i18n';
import { hapticLight, hapticSuccess } from '../../utils/haptics';
import { consumeSecondOpinion, consumeProcheMode, consumeNewTest } from '../../constants/quizIntent';
import { useLevel, isUnlocked, recordTypedPerson, type Level } from '../../constants/levels';
import DetectiveRules from '../../components/DetectiveRules';
import { deName } from '../../utils/frenchName';
import { requireAccount, openSignIn } from '../../constants/authGate';
import TabScrollView from '../../components/TabScrollView';
import { EnneagramEmblem } from '../../components/EnneagramCircle';
import AppIcon, { IconDisc, type AppIconName } from '../../components/AppIcon';

// You first: it is where Home says to start.
const SUBJECTS: { key: QuizSubject; icon: AppIconName; tint: string; titleKey: string; descKey: string }[] = [
  { key: 'self',   icon: 'self', tint: colors.accent, titleKey: 'subject.selfTitle',  descKey: 'subject.selfDesc' },
  { key: 'enfant', icon: 'child', tint: typeColor(5),  titleKey: 'subject.childTitle', descKey: 'subject.childDesc' },
];

/** Top bar title: who the test is about. */
const subjectTitle = (icon: AppIconName, title: string) => (
  <View style={styles.subjectTitle}>
    <AppIcon name={icon} size={22} />
    <Text style={styles.quizTopBarTitle}>{title}</Text>
  </View>
);

const TYPE_COLORS: Record<number, string> = {
  1: '#6b8f71', 2: '#c0713a', 3: '#d4a437', 4: '#7b68b5',
  5: '#4a90d9', 6: '#5b9e8f', 7: '#e07b54', 8: '#c0443a', 9: '#8fa68f',
};

/** Where the result starts on screen, under the title and the progress bar. */
const RESULT_TOP = 130;

/** What is kept on the account (the display notes are not). */
function stepsToSave(s: Deepening): { instincts?: string[]; triptych?: number[] } {
  return {
    ...(s.instincts ? { instincts: s.instincts } : {}),
    ...(s.triptych ? { triptych: s.triptych } : {}),
  };
}

export default function QuizScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 768;
  const { t, locale } = useT();
  useEffect(() => { trackScreen('quiz').catch(() => {}); }, []);

  const {
    phase, subject, ageBand, currentPage, scores,
    stepIndex, estimatedTotal, result, radarScores, childProfiles, canAdvance, pageIndex,
    selectSubject, goToProcheMode,
    updateResponse, updateGridPoint, skipGrid, advancePage, goToPrevPage,
    reset, restartSameSubject,
    goToSaveProfile, goToHistory, backToResult,
    saveChildResult, deleteChildProfile,
    startSecondOpinion, startSecondOpinionFromSaved, exitSecondOpinion,
    crossBase, crossOther, crossCombined, startCross, beginCross, cancelCross, abortCross, keepCombined,
    beginSecondQuestions, updateSecondResponse,
    advanceSecondPage, secondCurrentPage, secondPageIndex, secondTotal, secondResult,
  } = useAdaptiveQuiz();

  // "Ma famille" can ask for the second opinion (Profils → Quiz tab), and the
  // family map for the "Un proche" choice (detective rule 3).
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const subjectRef = useRef(subject);
  subjectRef.current = subject;
  const resultRef = useRef(result);
  resultRef.current = result;
  // The child / close-adult result already saved as a profile (nothing to lose).
  const profileSavedFor = useRef<typeof result>(null);
  useFocusEffect(
    useCallback(() => {
      // Read every flag, so that none lingers and fires on a later focus.
      const wantsSecond = consumeSecondOpinion();
      const wantsProche = consumeProcheMode();
      const wantsNew = consumeNewTest();
      if (!wantsSecond && !wantsProche && !wantsNew) return;
      // Home "next level" card: the choice of who to test (nothing to do if
      // it is already on screen).
      if (wantsNew && !wantsSecond && !wantsProche && phaseRef.current === 'select_subject') return;
      const open = async () => {
        if (!wantsSecond && !wantsProche) {
          reset();
          return;
        }
        if (!wantsSecond) {
          // Fresh start, as if "Un proche" had been tapped on the first screen.
          reset();
          goToProcheMode();
          return;
        }
        const r = await startSecondOpinionFromSaved();
        if (r === 'none') Alert.alert(t('second.introTitle'), t('second.needSelf'));
        else if (r === 'error') Alert.alert(t('second.introTitle'), t('second.loadError'));
      };
      // Don't silently discard unsaved work: a quiz in progress, the save
      // screen, or a child / close-adult result not saved yet (your own
      // result is saved automatically).
      const p = phaseRef.current;
      const hasUnsaved = p === 'questions' || p === 'save_profile'
        || p === 'cross_intro' || p === 'cross_result' || p === 'second_questions'
        || (p === 'result' && subjectRef.current !== 'self' && profileSavedFor.current !== resultRef.current);
      if (hasUnsaved) {
        Alert.alert(t('quiz.quitTitle'), t('quiz.quitBody'), [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('quiz.quitConfirm'), style: 'destructive', onPress: () => { open(); } },
        ]);
      } else {
        open();
      }
    }, [startSecondOpinionFromSaved, reset, goToProcheMode, t]),
  );

  // "Terminé" / back from the second opinion: if it was opened from
  // Ma famille (no result on screen), go back there.
  const leaveSecondOpinion = () => {
    if (result) { exitSecondOpinion(); return; }
    exitSecondOpinion();
    router.navigate('/profiles' as never);
  };

  // Save quiz result to Firebase au passage en 'result' — once per result
  // (coming back from the second opinion or the save screen must not save
  // the same quiz again).
  const savedResultRef = useRef<typeof result>(null);
  // Where this result is saved (your own history, a family profile): the
  // optional steps taken afterwards are added there.
  const savedAt = useRef<{ for: typeof result; quizAt: string | null; entryAt: string | null }>({ for: null, quizAt: null, entryAt: null });
  const markSaved = (r: typeof result, where: { quizAt?: string; entryAt?: string }) => {
    const known = savedAt.current.for === r ? savedAt.current : { quizAt: null, entryAt: null };
    savedAt.current = { for: r, quizAt: where.quizAt ?? known.quizAt, entryAt: where.entryAt ?? known.entryAt };
  };
  useEffect(() => {
    // On n'enregistre dans l'historique perso que SES propres tests (soi / enfant).
    // Un proche se sauvegarde explicitement comme profil nommé (pas d'auto-save).
    if (phase === 'result' && (subject === 'self' || subject === 'enfant') && result && !result.combined && savedResultRef.current !== result) {
      savedResultRef.current = result;
      const uid = auth.currentUser?.uid;
      const completedAt = new Date().toISOString();
      if (uid) {
        markSaved(result, { quizAt: completedAt });
        saveQuizResult(uid, {
          mode: subject === 'self' ? 'adulte' : (ageBand ?? 'enfant'),
          topType: result.topType,
          wingType: result.wingType,
          wingCertainty: result.wingCertainty,
          scores,
          completedAt,
        }).catch(() => {});
      }
    }
  }, [phase, subject, ageBand, result, scores]);

  // Your own type, to flag your lens on a result about someone else
  // (your child, or a loved one you described).
  const [raterType, setRaterType] = useState<number | null>(null);
  useEffect(() => {
    if (phase !== 'result' || (subject !== 'enfant' && subject !== 'proche-obs')) return;
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    let alive = true;
    getUserData(uid)
      .then((d) => {
        const self = (d?.quizResults ?? []).filter((r) => r.mode === 'adulte');
        if (alive) setRaterType(self.length ? self[self.length - 1].topType : null);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [phase, subject]);

  // Each new result counts once (not the combined view of the regard croisé,
  // nor coming back to the same result):
  //  - levels: your own test once, whoever else each time; the level it opens
  //    is announced at the top of that result (and only that one);
  //  - without an account, a gentle reminder after the 2nd (then the 4th)
  //    person typed, to keep them. Never a wall.
  const level = useLevel();
  const [levelUp, setLevelUp] = useState<{ n: Level; for: NonNullable<typeof result> } | null>(null);
  const [nudgeCount, setNudgeCount] = useState<number | null>(null);
  const countedResultRef = useRef<typeof result>(null);
  const levelBody = (n: Level) =>
    (n === 2 ? t('levels.opened2Body') : t('levels.opened3Body', { tab: t('tabs.celebrities') }));
  useEffect(() => {
    if (phase !== 'result' || !result || result.combined || countedResultRef.current === result) return;
    countedResultRef.current = result;
    const opened = recordTypedPerson(subject === 'self' ? 'self' : 'other');
    if (opened) {
      setLevelUp({ n: opened, for: result });
      hapticSuccess();
      AccessibilityInfo.announceForAccessibility(`${t('levels.openedTitle', { n: opened })}. ${levelBody(opened)}`);
    }
    if (!isAnonymousUser()) { setNudgeCount(null); return; }
    AsyncStorage.getItem('nudge:typed')
      .then((v) => {
        const n = (parseInt(v ?? '0', 10) || 0) + 1;
        AsyncStorage.setItem('nudge:typed', String(n)).catch(() => {});
        setNudgeCount(n === 2 || n === 4 ? n : null);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, result, subject, t]);

  // ── Optional steps after a result: the instinct, the triptych ──
  // Kept for the result they were taken on, dropped with it.
  const [deepState, setDeepState] = useState<{ for: typeof result; steps: Deepening } | null>(null);
  const deep = deepState && deepState.for === result ? deepState.steps : null;
  const [deepening, setDeepening] = useState<{ for: typeof result; kind: DeepenKind; rounds: DeepenRound[] } | null>(null);
  const startDeepening = (kind: DeepenKind) => {
    if (!result || !ageBand) return;
    hapticLight();
    setDeepening({
      for: result, kind,
      rounds: kind === 'instinct'
        ? buildInstinctRounds(ageBand)
        : buildTriptychRounds(result.topType, ageBand, new Set(result.shownIds)),
    });
  };
  // Back on the result, at the card the step started from (the result is
  // drawn again from the top, its answer would be out of sight).
  const resultScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const deepCardRef = useRef<React.ComponentRef<typeof View>>(null);
  const backToCard = useRef(false);
  const leaveDeepening = () => { backToCard.current = true; setDeepening(null); };
  const onDeepCardLayout = () => {
    if (!backToCard.current) return;
    backToCard.current = false;
    requestAnimationFrame(() => {
      deepCardRef.current?.measureInWindow((_x, y) => {
        resultScrollRef.current?.scrollTo({ y: Math.max(0, y - RESULT_TOP), animated: false });
      });
    });
  };
  const finishDeepening = (kind: DeepenKind, rounds: DeepenRound[]) => {
    leaveDeepening();
    if (!result) return;
    // A combined view (regard croisé) holds shares of 100, a test about 12 points.
    const base: Record<number, number> = {};
    result.allScores.forEach((s) => { base[s.type] = s.score * (result.combined ? 0.12 : 1); });
    const added: Deepening = kind === 'instinct'
      ? scoreInstincts(rounds) : scoreTriptych(result.topType, base, rounds);
    setDeepState({ for: result, steps: { ...(deep ?? {}), ...added } });
    hapticSuccess();
    AccessibilityInfo.announceForAccessibility(
      added.instinctEven ? t('deepen.instinct.even')
        : added.instincts ? `${t('deepen.instinct.kicker')} : ${instinctName(added.instincts[0], locale)}`
          : `${t('deepen.triptych.kicker')} : ${(added.triptych ?? []).join(', ')}`,
    );
    const uid = auth.currentUser?.uid;
    const steps = stepsToSave(added);
    if (uid && savedAt.current.for === result && Object.keys(steps).length) {
      saveDeepening(uid, savedAt.current, steps).catch(() => {});
    }
  };

  // ── Entrance animations: fade the segment bar in, reveal the result card ──
  const barAnim = useRef(new Animated.Value(0)).current;
  const questionsScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  // The page must not scroll while the grid point is being dragged.
  const [gridDragging, setGridDragging] = useState(false);
  // Each new page starts at the top.
  useEffect(() => {
    questionsScrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [pageIndex, phase]);
  const resultAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (phase === 'questions') {
      Animated.timing(barAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    }
  }, [phase, barAnim]);
  useEffect(() => {
    if (phase === 'result') {
      resultAnim.setValue(0);
      Animated.timing(resultAnim, { toValue: 1, duration: 450, useNativeDriver: true }).start();
    }
  }, [phase, resultAnim]);

  // ─────────────────────────────────────────────
  //  PHASE: select_subject
  // ─────────────────────────────────────────────
  if (phase === 'select_subject') {
    return (
      <TabScrollView style={styles.startScreen} contentContainerStyle={styles.startContent}>
        <View style={styles.startInner}>
          <EnneagramEmblem size={132} />
          <Text style={styles.startTitle} accessibilityRole="header">{t('subject.title')}</Text>
          <Text style={styles.startSub}>{t('subject.subtitle')}</Text>

          <View style={styles.tiles}>
            {SUBJECTS.map((s) => (
              <Pressable
                key={s.key}
                onPress={() => { hapticLight(); selectSubject(s.key); }}
                accessibilityRole="button"
                accessibilityLabel={`${t(s.titleKey)}. ${t(s.descKey)}`}
                style={({ pressed }) => [styles.tile, pressed && styles.tilePressed]}
              >
                <LinearGradient
                  colors={[s.tint + '66', s.tint + '1a']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0.6, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <IconDisc name={s.icon} size={64} />
                <Text style={styles.tileTitle}>{t(s.titleKey)}</Text>
                <Text style={styles.tileDesc}>{t(s.descKey)}</Text>
              </Pressable>
            ))}
          </View>

          {/* Typing someone close opens at level 2 (after a first test):
              shown greyed before, with what opens it. */}
          {isUnlocked('proche', level) ? (
            <Pressable
              onPress={() => { hapticLight(); goToProcheMode(); }}
              accessibilityRole="button"
              style={({ pressed }) => [styles.startRow, pressed && styles.tilePressed]}
            >
              <IconDisc name="close" size={48} />
              <View style={styles.modeText}>
                <Text style={styles.modeTitle}>{t('subject.procheTitle')}</Text>
                <Text style={styles.startRowDesc}>{t('subject.procheDesc')}</Text>
              </View>
              <Text style={styles.startRowArrow}>›</Text>
            </Pressable>
          ) : (
            <View
              style={[styles.startRow, styles.modeCardLocked]}
              accessible
              accessibilityState={{ disabled: true }}
              accessibilityLabel={`${t('subject.procheTitle')}. ${t('locked.procheHint')}`}
            >
              <IconDisc name="close" size={48} style={styles.lockedFade} />
              <View style={styles.modeText}>
                <Text style={[styles.modeTitle, styles.lockedFade]}>{t('subject.procheTitle')}</Text>
                <Text style={styles.startRowDesc}>{t('locked.procheHint')}</Text>
              </View>
            </View>
          )}

          {childProfiles.length > 0 && (
            <Pressable
              onPress={goToHistory}
              accessibilityRole="button"
              style={({ pressed }) => [styles.historyLink, pressed && { opacity: 0.6 }]}
            >
              <Text style={styles.historyBtnText}>
                {t('subject.history')} ({childProfiles.length})  ›
              </Text>
            </Pressable>
          )}
        </View>
      </TabScrollView>
    );
  }

  // ─────────────────────────────────────────────
  //  PHASE: history
  // ─────────────────────────────────────────────
  if (phase === 'history') {
    return <HistoryScreen profiles={childProfiles} onBack={reset} onDelete={deleteChildProfile} />;
  }

  // ─────────────────────────────────────────────
  //  PHASE: save_profile
  // ─────────────────────────────────────────────
  if (phase === 'save_profile') {
    return (
      <SaveProfileScreen
        // Only offer to add to someone of the same kind (a child's result
        // never lands in an adult's history, and vice versa).
        existingProfiles={childProfiles.filter((p) =>
          subject === 'enfant' ? p.kind !== 'adult' : p.kind === 'adult')}
        isAdult={subject !== 'enfant'}
        onCancel={backToResult}
        onSave={async (name, age, existingId) => {
          try {
            const entryAt = await saveChildResult(name, age, existingId, deep ? stepsToSave(deep) : undefined);
            if (entryAt) markSaved(result, { entryAt });
          } catch {
            // Nothing was written (offline, or the chosen profile was deleted
            // meanwhile): keep the form; the family list is reloaded.
            Alert.alert(t('saveProfile.errorTitle'), t('saveProfile.errorBody'));
            return;
          }
          profileSavedFor.current = result;
          backToResult();
        }}
      />
    );
  }

  // ─────────────────────────────────────────────
  //  PHASE: proche_mode (il répond / je le décris)
  // ─────────────────────────────────────────────
  if (phase === 'proche_mode') {
    const choice = (icon: AppIconName, title: string, desc: string, subject: QuizSubject) => (
      <Pressable
        onPress={() => { hapticLight(); selectSubject(subject); }}
        accessibilityRole="button"
        accessibilityLabel={`${title}. ${desc}`}
        style={({ pressed }) => [styles.modeCard, pressed && styles.modeCardPressed]}
      >
        <IconDisc name={icon} size={56} style={styles.modeIcon} />
        <View style={styles.modeText}>
          <Text style={styles.modeTitle}>{title}</Text>
          <Text style={styles.modeDesc}>{desc}</Text>
        </View>
      </Pressable>
    );
    return (
      <View style={styles.narrowContainer}>
        <View style={styles.quizTopBar}>
          <Pressable
            onPress={reset}
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            style={styles.quizBackBtn}
          >
            <Text style={styles.quizBackBtnText}>‹</Text>
          </Pressable>
          {subjectTitle('close', t('subject.procheTitle'))}
          <View style={styles.quizBackBtn} />
        </View>
        <TabScrollView style={styles.scrollFlex} contentContainerStyle={[styles.startContent, styles.choiceContent]}>
          <View style={styles.startInner}>
            <Text style={styles.startTitle} accessibilityRole="header">{t('proche.title')}</Text>
            <Text style={styles.startSub}>{t('proche.subtitle')}</Text>
            {choice('answers', t('proche.selfTitle'), t('proche.selfDesc'), 'proche-self')}
            {choice('observe', t('proche.obsTitle'), t('proche.obsDesc'), 'proche-obs')}
          </View>
        </TabScrollView>
      </View>
    );
  }

  // ─────────────────────────────────────────────
  //  PHASE: second_intro (passe le tél à un proche)
  // ─────────────────────────────────────────────
  if (phase === 'second_intro') {
    return (
      <View style={styles.selectContainer}>
        <View style={styles.selectInner}>
          <IconDisc name="close" size={88} style={styles.introIcon} />
          <Text style={styles.selectTitle}>{t('second.introTitle')}</Text>
          <Text style={styles.selectSub}>{t('second.introBody')}</Text>
          <Pressable
            onPress={() => { hapticLight(); beginSecondQuestions(); }}
            style={({ pressed }) => [styles.saveBtn, { width: '100%' }, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.saveBtnText}>{t('second.introStart')}</Text>
          </Pressable>
          <Pressable onPress={leaveSecondOpinion} style={styles.skipBtn}>
            <Text style={styles.skipBtnText}>{t('second.introCancel')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // ─────────────────────────────────────────────
  //  PHASE: second_questions (round court, pool observé)
  // ─────────────────────────────────────────────
  if (phase === 'second_questions' && secondCurrentPage) {
    const last = secondPageIndex >= secondTotal - 1;
    return (
      <View style={styles.narrowContainer}>
        <View style={styles.quizTopBar}>
          <Pressable onPress={leaveSecondOpinion} style={styles.quizBackBtn}>
            <Text style={styles.quizBackBtnText}>‹</Text>
          </Pressable>
          {subjectTitle('close', t('subject.procheTitle'))}
          <View style={styles.quizBackBtn} />
        </View>
        <TabScrollView
          style={styles.scrollFlex}
          contentContainerStyle={styles.narrowScroll}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.progressCaption, { marginTop: spacing.md }]}>
            {t('second.pageN', { n: secondPageIndex + 1 })}
          </Text>
          <View style={styles.questionArea}>
            <AdaptiveQuestion
              page={secondCurrentPage}
              pageIndex={secondPageIndex}
              ageBand={'adulte-obs'}
              onChange={updateSecondResponse}
            />
            <View style={styles.navRow}>
              <View style={{ width: 100 }} />
              <Pressable
                onPress={() => { hapticLight(); advanceSecondPage(); }}
                style={({ pressed }) => [styles.navBtn, styles.navBtnPrimary, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.navBtnPrimaryText}>
                  {last ? t('second.seeResult') : t('quiz.nextPage')}
                </Text>
              </Pressable>
            </View>
          </View>
        </TabScrollView>
      </View>
    );
  }

  // ─────────────────────────────────────────────
  //  PHASE: second_result (accord / divergence)
  // ─────────────────────────────────────────────
  // ─────────────────────────────────────────────
  //  PHASE: cross_intro / cross_result (regard croisé sur l'enfant)
  // ─────────────────────────────────────────────
  if (phase === 'cross_intro') {
    return (
      <View style={styles.selectContainer}>
        <View style={styles.selectInner}>
          <IconDisc name="close" size={88} style={styles.introIcon} />
          <Text style={styles.selectTitle}>{t('cross.introTitle')}</Text>
          <Text style={styles.selectSub}>{t('cross.introBody')}</Text>
          <Pressable
            onPress={() => { hapticLight(); beginCross(); }}
            style={({ pressed }) => [styles.saveBtn, { width: '100%' }, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.saveBtnText}>{t('cross.introStart')}</Text>
          </Pressable>
          <Pressable onPress={cancelCross} style={styles.skipBtn}>
            <Text style={styles.skipBtnText}>{t('cross.introCancel')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }
  if (phase === 'cross_result' && crossBase && crossOther && crossCombined) {
    return (
      <CrossResultScreen
        first={crossBase}
        other={crossOther}
        combined={crossCombined}
        onSave={() => requireAccount(() => {
          // Steps taken on the first view stay with the child: the instinct
          // always, the triptych if it still starts from the same type.
          if (deepState && deepState.for === crossBase) {
            const { triptych, triptychSoft, ...kept } = deepState.steps;
            const same = crossCombined.topType === crossBase.topType;
            setDeepState({ for: crossCombined, steps: { ...kept, ...(same ? { triptych, triptychSoft } : {}) } });
          }
          keepCombined();
        })}
        onDone={reset}
      />
    );
  }

  if (phase === 'second_result' && secondResult) {
    return <SecondResultScreen sr={secondResult} onDone={leaveSecondOpinion} />;
  }

  // ─────────────────────────────────────────────
  //  Optional step in progress (over the result it starts from)
  // ─────────────────────────────────────────────
  if (phase === 'result' && result && ageBand && deepening && deepening.for === result) {
    const { kind } = deepening;
    return (
      <DeepenFlow
        key={kind}
        kind={kind}
        band={ageBand}
        initialRounds={deepening.rounds}
        onDone={(rounds) => finishDeepening(kind, rounds)}
        onCancel={leaveDeepening}
      />
    );
  }

  // ── Common header pour le flow actif ──
  // Confirm before discarding an in-progress quiz (back during questions wipes
  // all answers). On result/other phases, just reset.
  const handleBack = () => {
    if (phase === 'questions') {
      // During the other parent's test, leaving goes back to the first
      // parent's result instead of discarding it.
      Alert.alert(
        t('quiz.quitTitle'),
        crossBase ? t('cross.quitBody') : t('quiz.quitBody'),
        [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('quiz.quitConfirm'), style: 'destructive', onPress: crossBase ? abortCross : reset },
        ],
      );
    } else {
      reset();
    }
  };

  const subjectHeader =
    subject === 'self'
      ? subjectTitle('self', t('subject.selfTitle'))
      : (subject === 'proche-self' || subject === 'proche-obs')
        ? subjectTitle('close', t('subject.procheTitle'))
        : subjectTitle('child', t('subject.childTitle'));

  // The most likely types take more room as the answers come in (no legend).
  const barSection = (
    <Animated.View style={[styles.segmentSection, { opacity: barAnim }]}>
      <SegmentBar scores={radarScores} />
    </Animated.View>
  );

  const topBar = (
    <View style={styles.quizTopBar}>
      <Pressable onPress={handleBack} style={styles.quizBackBtn}>
        <Text style={styles.quizBackBtnText}>‹</Text>
      </Pressable>
      {subjectHeader}
      <View style={styles.quizBackBtn} />
    </View>
  );

  // Progression : stepIndex / estimatedTotal
  const progress =
    phase === 'result' ? 1 :
    Math.min(stepIndex / Math.max(1, estimatedTotal), 0.98);

  const progressCaption =
    phase === 'questions' && currentPage
      ? (currentPage.kind === 'wing' ? t('quiz.lastStep') : t('quiz.pageN', { n: pageIndex + 1 }))
      : null;

  const progressBar = (
    <View>
      <View style={styles.progressTrack}>
        <LinearGradient
          colors={[colors.accent, '#e8a06a']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.progressFill, { width: `${progress * 100}%` as any }]}
        />
      </View>
      {progressCaption && <Text style={styles.progressCaption}>{progressCaption}</Text>}
    </View>
  );

  // ─────────────────────────────────────────────
  //  Contenu central selon la phase
  // ─────────────────────────────────────────────
  let mainContent: React.ReactNode = null;

  // Pages du quiz (likert / budget / final / wing)
  if (phase === 'questions' && currentPage && ageBand) {
    mainContent = (
      <View>
        {/* One child test, written for 10 and over: say so before starting. */}
        {subject === 'enfant' && pageIndex === 0 && (
          <>
            <View style={styles.childNotice}>
              <Text style={styles.childNoticeText}>{crossBase ? t('cross.notice') : t('quiz.childNotice')}</Text>
            </View>
            {/* Folded to one row: the first questions stay in view on a small phone. */}
            <DetectiveRules collapsible style={styles.rulesCard} />
          </>
        )}
        <AdaptiveQuestion
          page={currentPage}
          pageIndex={pageIndex}
          ageBand={ageBand}
          onChange={updateResponse}
          onGridChange={updateGridPoint}
          onGridSkip={skipGrid}
          onGridDragChange={setGridDragging}
        />
        {(currentPage.kind === 'budget' || currentPage.kind === 'final') && !canAdvance && (
          <Text style={styles.navHint}>{t('quiz.distributeToContinue')}</Text>
        )}
        {currentPage.kind === 'grid' && !canAdvance && (
          <Text style={styles.navHint}>{t('quizGrid.dragToContinue')}</Text>
        )}
        {currentPage.kind === 'wing' && !canAdvance && (
          <Text style={styles.navHint}>{t('quiz.wingMustDiffer')}</Text>
        )}
        <View style={styles.navRow}>
          {pageIndex > 0 ? (
            <Pressable onPress={goToPrevPage} style={({ pressed }) => [styles.navBtn, styles.navBtnGhost, pressed && { opacity: 0.7 }]}>
              <Text style={styles.navBtnGhostText}>← {t('common.previous')}</Text>
            </Pressable>
          ) : <View style={{ width: 100 }} />}
          <Pressable
            onPress={() => { hapticLight(); advancePage(); }}
            disabled={!canAdvance}
            style={({ pressed }) => [
              styles.navBtn,
              styles.navBtnPrimary,
              !canAdvance && { opacity: 0.4 },
              pressed && canAdvance && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.navBtnPrimaryText}>
              {currentPage.kind === 'wing' ? t('quiz.seeProfile') : t('quiz.nextPage')}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // Résultat
  if (phase === 'result' && result) {
    // Adapter du résultat adaptatif vers le format attendu par QuizResult
    const adaptedResult = {
      topType: result.topType,
      topPercent: result.topPercent,
      secondType: result.secondType,
      secondPercent: result.secondPercent,
      thirdType: result.thirdType,
      thirdPercent: result.thirdPercent,
      wingType: result.wingType,
      wingCertainty: result.wingCertainty,
      isAmbiguous: result.confidence < 60,
      ambiguousPair: null as [number, number] | null,
      insightKind: result.insightKind,
      combined: result.combined,
    };
    // mode pour QuizResult : 'enfant' si subject=enfant, 'adulte' si self
    const legacyMode = subject === 'enfant' ? 'enfant' : 'adulte';

    mainContent = (
      <Animated.View
        style={{
          opacity: resultAnim,
          transform: [{ translateY: resultAnim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        }}
      >
        {/* A level just opened with this result */}
        {levelUp && levelUp.for === result && (
          <View style={styles.levelUpCard}>
            <Text style={styles.levelUpTitle} accessibilityLabel={t('levels.openedTitle', { n: levelUp.n })}>
              {'🗝️ '}{t('levels.openedTitle', { n: levelUp.n })}
            </Text>
            <Text style={styles.levelUpBody}>{levelBody(levelUp.n)}</Text>
          </View>
        )}

        <QuizResult
          result={adaptedResult}
          mode={legacyMode}
          onViewProfile={(type) => {
            // The profile page adapts to who the result is about. The second
            // lead of a two-tracks result opens without the top type's wing.
            const who = subject === 'enfant' ? 'child' : subject === 'self' ? 'self' : 'adult';
            const ty = type ?? result.topType;
            const extra = ty !== result.topType ? ''
              : (result.wingType ? `&wing=${result.wingType}` : '')
                + (deep?.instincts ? `&instinct=${deep.instincts[0]}` : '')
                + (deep?.triptych ? `&t=${deep.triptych.join('-')}` : '');
            router.push(`/profiles/${ty}?who=${who}${extra}` as never);
          }}
          onSaveProfile={() => requireAccount(goToSaveProfile)}
          onNewChild={restartSameSubject}
          onReset={reset}
          forProche={subject === 'proche-self' || subject === 'proche-obs'}
          procheMode={subject === 'proche-obs' ? 'obs' : subject === 'proche-self' ? 'self' : undefined}
          raterType={subject === 'enfant' || subject === 'proche-obs' ? raterType : null}
        >
          <View ref={deepCardRef} collapsable={false} onLayout={onDeepCardLayout}>
          <DeepenCard
            topType={result.topType}
            deep={deep}
            secondLead={isTwoTracks(result.insightKind) ? result.secondType : null}
            isChild={subject === 'enfant'}
            onStart={startDeepening}
            onOpen={(kind, type) => router.push((kind === 'instinct'
              ? `/instincts?type=${type ?? result.topType}&instinct=${deep?.instincts?.[0] ?? ''}`
              : `/triptych?t=${(deep?.triptych ?? []).join('-')}`) as never)}
          />
          </View>
        </QuizResult>

        {/* Gentle reminder to create an account (anonymous users only) */}
        {nudgeCount != null && isAnonymousUser() && (
          <View style={styles.nudgeCard}>
            <Text style={styles.nudgeText}>{t('quiz.nudgeText', { n: nudgeCount })}</Text>
            <View style={styles.nudgeRow}>
              <Pressable
                onPress={() => {
                  setNudgeCount(null);
                  if (subject === 'self') openSignIn();
                  else requireAccount(goToSaveProfile);
                }}
                accessibilityRole="button"
                style={({ pressed }) => [styles.nudgeCta, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.nudgeCtaText}>{t('quiz.nudgeCta')}</Text>
              </Pressable>
              <Pressable
                onPress={() => setNudgeCount(null)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.nudgeLater, pressed && { opacity: 0.6 }]}
              >
                <Text style={styles.nudgeLaterText}>{t('quiz.nudgeLater')}</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Regard croisé : l'autre parent refait le test de l'enfant */}
        {subject === 'enfant' && !result.combined && (
          <Pressable
            onPress={() => { hapticLight(); startCross(); }}
            style={({ pressed }) => [styles.secondCta, pressed && { opacity: 0.85 }]}
          >
            <IconDisc name="close" size={44} />
            <View style={{ flex: 1 }}>
              <Text style={styles.secondCtaText}>{t('cross.cta')}</Text>
              <Text style={styles.secondCtaHint}>{t('cross.ctaHint')}</Text>
            </View>
            <Text style={styles.secondCtaArrow}>›</Text>
          </Pressable>
        )}

        {/* Second avis : proposé seulement pour l'auto-évaluation */}
        {subject === 'self' && (
          <Pressable
            onPress={() => { hapticLight(); startSecondOpinion(); }}
            style={({ pressed }) => [styles.secondCta, pressed && { opacity: 0.85 }]}
          >
            <IconDisc name="observe" size={44} />
            <View style={{ flex: 1 }}>
              <Text style={styles.secondCtaText}>{t('second.cta')}</Text>
              <Text style={styles.secondCtaHint}>{t('second.ctaHint')}</Text>
            </View>
            <Text style={styles.secondCtaArrow}>›</Text>
          </Pressable>
        )}

        {/* Score de confiance (sans bouton "Affiner" — retiré en v3) */}
        <ConfidenceBar confidence={result.confidence} />
      </Animated.View>
    );
  }

  // ── Layout ──
  if (isWide) {
    return (
      <View style={styles.narrowContainer}>
        {topBar}
        {progressBar}
        {barSection}
        <TabScrollView
          ref={resultScrollRef}
          style={styles.scrollFlex}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!gridDragging}
        >
          {mainContent}
        </TabScrollView>
      </View>
    );
  }

  // Phone, during the questions: the segment bar stays pinned at the top.
  if (phase === 'questions') {
    return (
      <View style={styles.narrowContainer}>
        {topBar}
        {progressBar}
        <TabScrollView
          // Its own scroll view (key): the result opens at the top, not at
          // the scroll position of the last question page.
          key="questions"
          ref={questionsScrollRef}
          style={styles.scrollFlex}
          contentContainerStyle={styles.narrowScroll}
          showsVerticalScrollIndicator={false}
          stickyHeaderIndices={[0]}
          scrollEnabled={!gridDragging}
        >
          <View style={styles.barSticky}>{barSection}</View>
          <View style={styles.questionArea}>{mainContent}</View>
        </TabScrollView>
      </View>
    );
  }

  return (
    <View style={styles.narrowContainer}>
      {topBar}
      {progressBar}
      <TabScrollView
        ref={resultScrollRef}
        style={styles.scrollFlex}
        contentContainerStyle={styles.narrowScroll}
        showsVerticalScrollIndicator={false}
      >
        {barSection}
        <View style={styles.questionArea}>{mainContent}</View>
      </TabScrollView>
    </View>
  );
}

// ─────────────────────────────────────────────
//  Save Profile screen
// ─────────────────────────────────────────────

function SaveProfileScreen({
  existingProfiles, isAdult, onCancel, onSave,
}: {
  existingProfiles: ChildProfile[];
  isAdult?: boolean;
  onCancel: () => void;
  onSave: (name: string, age: number | undefined, existingId: string | undefined) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [ageStr, setAgeStr] = useState('');
  const [selectedExisting, setSelectedExisting] = useState<string | null>(null);
  const { t } = useT();

  const [saving, setSaving] = useState(false);
  // A profile deleted meanwhile disappears from the list: forget it.
  useEffect(() => {
    if (selectedExisting && !existingProfiles.some(p => p.id === selectedExisting)) setSelectedExisting(null);
  }, [existingProfiles, selectedExisting]);
  const canSave = (selectedExisting || name.trim().length > 0) && !saving;

  return (
    <TabScrollView style={styles.saveContainer} contentContainerStyle={styles.saveContent}>
      <View style={styles.quizTopBar}>
        <Pressable onPress={onCancel} style={styles.quizBackBtn}>
          <Text style={styles.quizBackBtnText}>‹</Text>
        </Pressable>
        <Text style={styles.quizTopBarTitle}>{t('saveProfile.title')}</Text>
        <View style={styles.quizBackBtn} />
      </View>

      <Text style={styles.saveTitle}>{t('saveProfile.title')}</Text>
      <Text style={styles.saveSub}>{t('saveProfile.subtitle')}</Text>

      {existingProfiles.length > 0 && (
        <>
          <Text style={styles.saveSectionLabel}>{t('saveProfile.addToExisting')}</Text>
          {existingProfiles.map(p => (
            <Pressable
              key={p.id}
              onPress={() => { setSelectedExisting(p.id); setName(''); setAgeStr(p.age != null ? String(p.age) : ''); }}
              style={[
                styles.saveProfileCard,
                selectedExisting === p.id && styles.saveProfileCardActive,
              ]}
            >
              <Text style={styles.saveProfileName}>{p.name}</Text>
              <Text style={styles.saveProfileMeta}>
                {p.history.length > 1 ? t('history.nbTests', { n: p.history.length }) : t('history.nbTest', { n: p.history.length })} · {t('history.last', { t: p.history[p.history.length - 1]?.topType })}
              </Text>
            </Pressable>
          ))}

          <Text style={[styles.saveSectionLabel, { marginTop: spacing.lg }]}>{t('saveProfile.createNew')}</Text>
        </>
      )}

      <TextInput
        value={name}
        onChangeText={(tt) => { if (selectedExisting) setAgeStr(''); setName(tt); setSelectedExisting(null); }}
        placeholder={t('saveProfile.namePlaceholder')}
        placeholderTextColor={colors.textMuted}
        style={[styles.saveInput, styles.saveInputWithHint]}
      />
      <Text style={styles.saveHint}>{t('dataNotice.nameHint')}</Text>
      {!isAdult && (
        <TextInput
          value={ageStr}
          onChangeText={setAgeStr}
          placeholder={t('saveProfile.agePlaceholder')}
          placeholderTextColor={colors.textMuted}
          keyboardType="numeric"
          style={styles.saveInput}
        />
      )}

      <Pressable
        onPress={async () => {
          // One save at a time (a double tap must not add the profile twice).
          if (saving) return;
          setSaving(true);
          try {
            const age = isAdult ? undefined : (ageStr ? parseInt(ageStr, 10) : undefined);
            await onSave(name, age, selectedExisting ?? undefined);
          } finally {
            setSaving(false);
          }
        }}
        disabled={!canSave}
        style={({ pressed }) => [
          styles.saveBtn,
          !canSave && { opacity: 0.4 },
          pressed && canSave && { opacity: 0.85 },
        ]}
      >
        <Text style={styles.saveBtnText}>{t('saveProfile.save')}</Text>
      </Pressable>

      <Pressable onPress={onCancel} style={styles.skipBtn}>
        <Text style={styles.skipBtnText}>{t('common.cancel')}</Text>
      </Pressable>
    </TabScrollView>
  );
}

// ─────────────────────────────────────────────
//  History screen
// ─────────────────────────────────────────────

function HistoryScreen({ profiles, onBack, onDelete }: { profiles: ChildProfile[]; onBack: () => void; onDelete: (id: string) => void }) {
  const { t, locale } = useT();
  const dateLocale = locale === 'en' ? 'en-US' : 'fr-FR';
  return (
    <TabScrollView style={styles.saveContainer} contentContainerStyle={styles.saveContent}>
      <View style={styles.quizTopBar}>
        <Pressable onPress={onBack} style={styles.quizBackBtn}>
          <Text style={styles.quizBackBtnText}>‹</Text>
        </Pressable>
        <Text style={styles.quizTopBarTitle}>{t('history.title')}</Text>
        <View style={styles.quizBackBtn} />
      </View>

      {profiles.length === 0 ? (
        <Text style={styles.historyEmpty}>{t('history.empty')}</Text>
      ) : (
        profiles.map(p => (
          <View key={p.id} style={styles.historyCard}>
            <View style={styles.historyCardHeader}>
              <Text style={styles.historyCardName}>{p.name}</Text>
              <View style={styles.historyCardHeaderRight}>
                {p.age !== undefined && (
                  <Text style={styles.historyCardAge}>{t('subject.yearsOld', { n: p.age })}</Text>
                )}
                <Pressable
                  hitSlop={10}
                  onPress={() => Alert.alert(
                    t('history.deleteTitle'),
                    t('history.deleteBody', { name: p.name, deName: deName(p.name) }),
                    [
                      { text: t('common.cancel'), style: 'cancel' },
                      { text: t('history.deleteAction'), style: 'destructive', onPress: () => onDelete(p.id) },
                    ],
                  )}
                  style={({ pressed }) => [styles.historyDeleteBtn, pressed && { opacity: 0.6 }]}
                >
                  <Text style={styles.historyDeleteIcon}>🗑</Text>
                </Pressable>
              </View>
            </View>

            {p.history.map((entry, idx) => {
              const v3 = TYPES_V3[entry.topType as EnneaType];
              const typeName = v3 ? getTypeText(v3, 'name', locale) : (TYPES[entry.topType - 1]?.name ?? '');
              return (
                <View key={idx} style={styles.historyEntry}>
                  <View style={[styles.historyDot, { backgroundColor: TYPE_COLORS[entry.topType] }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.historyEntryDate}>
                      {new Date(entry.date).toLocaleDateString(dateLocale, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </Text>
                    <Text style={styles.historyEntryType}>
                      {t('result.type')} {entry.topType}{entry.wingType ? `w${entry.wingType}` : ''} · {typeName}
                    </Text>
                    <Text style={styles.historyEntryPercent}>
                      {t('history.vsSecond', { p: entry.topPercent, q: entry.secondPercent, t: entry.secondType })}
                    </Text>
                    {entry.note && (
                      <Text style={styles.historyEntryNote}>« {entry.note} »</Text>
                    )}
                  </View>
                </View>
              );
            })}

            {p.history.length >= 2 && (
              <Text style={styles.historyEvolution}>
                {p.history[0].topType === p.history[p.history.length - 1].topType
                  ? t('history.stable', { n: p.history.length })
                  : t(p.kind === 'adult' ? 'history.evolutionAdult' : 'history.evolution', { from: p.history[0].topType, to: p.history[p.history.length - 1].topType })}
              </Text>
            )}
          </View>
        ))
      )}
    </TabScrollView>
  );
}

// ─────────────────────────────────────────────
//  Second opinion result (you vs a close person)
// ─────────────────────────────────────────────

// Two parents' views of the same child, side by side, and the combined view.
function CrossResultScreen({ first, other, combined, onSave, onDone }: {
  first: AdaptiveResult; other: AdaptiveResult; combined: AdaptiveResult;
  onSave: () => void; onDone: () => void;
}) {
  const { t, locale } = useT();
  const agree = first.topType === other.topType;
  const pct = (r: AdaptiveResult, ty: number) => r.allScores.find((s) => s.type === ty)?.percent ?? 0;
  // The types that matter: the first three of the combined view.
  const shown = combined.allScores.slice(0, 3).map((s) => s.type);
  const nameOf = (ty: number) => {
    const v3 = TYPES_V3[ty as EnneaType];
    return v3 ? getTypeText(v3, 'name', locale) : (TYPES[ty - 1]?.name ?? '');
  };
  // Hesitant combined view: two leads, as on the result screen that follows.
  const hesitant = isTwoTracks(combined.insightKind);
  return (
    <TabScrollView style={styles.saveContainer} contentContainerStyle={styles.saveContent}>
      <View style={styles.quizTopBar}>
        <Pressable onPress={onDone} style={styles.quizBackBtn} accessibilityRole="button" accessibilityLabel={t('common.back')}>
          <Text style={styles.quizBackBtnText}>‹</Text>
        </Pressable>
        <Text style={styles.quizTopBarTitle}>{t('cross.resultTitle')}</Text>
        <View style={styles.quizBackBtn} />
      </View>

      <Text style={styles.saveTitle}>{agree ? t('cross.agreeTitle') : t('cross.divergeTitle')}</Text>
      <Text style={styles.saveSub}>
        {agree
          ? t('cross.agreeBody', { t: first.topType })
          : t('cross.divergeBody', { a: first.topType, b: other.topType })}
      </Text>

      <View style={{ paddingHorizontal: spacing.lg, gap: spacing.md }}>
        {shown.map((ty) => (
          <View key={ty} style={styles.cmpRow}>
            <Text style={styles.cmpType}>{t('result.type')} {ty} · {nameOf(ty)}</Text>
            <View style={styles.cmpBarLine}>
              <Text style={styles.cmpBarLabel}>{t('cross.firstLabel')}</Text>
              <View style={styles.cmpTrack}>
                <View style={[styles.cmpFill, { width: `${pct(first, ty)}%` as any, backgroundColor: colors.accent }]} />
              </View>
              <Text style={styles.cmpPct}>{pct(first, ty)}%</Text>
            </View>
            <View style={styles.cmpBarLine}>
              <Text style={styles.cmpBarLabel}>{t('cross.secondLabel')}</Text>
              <View style={styles.cmpTrack}>
                <View style={[styles.cmpFill, { width: `${pct(other, ty)}%` as any, backgroundColor: TYPE_COLORS[ty] }]} />
              </View>
              <Text style={styles.cmpPct}>{pct(other, ty)}%</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.crossCombined}>
        <Text style={styles.crossCombinedLabel}>{t('cross.combinedLabel')}</Text>
        {hesitant ? (
          <>
            <Text style={styles.crossCombinedKicker}>{t('twoTracks.kicker')}</Text>
            {[combined.topType, combined.secondType].map((ty) => (
              <Text key={ty} style={styles.crossCombinedValue}>
                {`${t('result.type')} ${ty} · ${nameOf(ty)}`}
              </Text>
            ))}
          </>
        ) : (
          <Text style={styles.crossCombinedValue}>
            {t('cross.combinedValue', { t: combined.topType, w: combined.wingType, name: nameOf(combined.topType) })}
          </Text>
        )}
      </View>

      <Pressable onPress={onSave} style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.85 }]}>
        <Text style={styles.saveBtnText}>{t('cross.save')}</Text>
      </Pressable>
      <Pressable onPress={onDone} style={styles.skipBtn}>
        <Text style={styles.skipBtnText}>{t('cross.done')}</Text>
      </Pressable>
    </TabScrollView>
  );
}

function SecondResultScreen({ sr, onDone }: { sr: SecondOpinionResult; onDone: () => void }) {
  const { t, locale } = useT();
  const agree = sr.agree;
  return (
    <TabScrollView style={styles.saveContainer} contentContainerStyle={styles.saveContent}>
      <View style={styles.quizTopBar}>
        <Pressable onPress={onDone} style={styles.quizBackBtn}>
          <Text style={styles.quizBackBtnText}>‹</Text>
        </Pressable>
        <Text style={styles.quizTopBarTitle}>{t('second.resultTitle')}</Text>
        <View style={styles.quizBackBtn} />
      </View>

      <Text style={styles.saveTitle}>
        {!sr.observerAnswered ? t('second.noAnswerTitle') : agree ? t('second.agreeTitle') : t('second.divergeTitle')}
      </Text>
      <Text style={styles.saveSub}>
        {!sr.observerAnswered
          ? t('second.noAnswer')
          : agree
            ? t('second.agreeBody', { self: sr.selfTop })
            : t('second.divergeBody', { self: sr.selfTop, obs: sr.observerTop })}
      </Text>

      <View style={{ paddingHorizontal: spacing.lg, gap: spacing.md }}>
        {sr.candidates.map((c) => {
          const v3 = TYPES_V3[c.type as EnneaType];
          const name = v3 ? getTypeText(v3, 'name', locale) : (TYPES[c.type - 1]?.name ?? '');
          return (
            <View key={c.type} style={styles.cmpRow}>
              <Text style={styles.cmpType}>{t('result.type')} {c.type} · {name}</Text>
              <View style={styles.cmpBarLine}>
                <Text style={styles.cmpBarLabel}>{t('second.youLabel')}</Text>
                <View style={styles.cmpTrack}>
                  <View style={[styles.cmpFill, { width: `${c.selfPercent}%` as any, backgroundColor: colors.accent }]} />
                </View>
                <Text style={styles.cmpPct}>{c.selfPercent}%</Text>
              </View>
              <View style={styles.cmpBarLine}>
                <Text style={styles.cmpBarLabel}>{t('second.themLabel')}</Text>
                <View style={styles.cmpTrack}>
                  <View style={[styles.cmpFill, { width: `${c.obsPercent}%` as any, backgroundColor: TYPE_COLORS[c.type] }]} />
                </View>
                <Text style={styles.cmpPct}>{c.obsPercent}%</Text>
              </View>
            </View>
          );
        })}
      </View>

      <Pressable onPress={onDone} style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.85 }]}>
        <Text style={styles.saveBtnText}>{t('second.done')}</Text>
      </Pressable>
    </TabScrollView>
  );
}

// ─────────────────────────────────────────────
//  STYLES
// ─────────────────────────────────────────────

const styles = StyleSheet.create({
  selectContainer: {
    flex: 1, backgroundColor: colors.bg,
    justifyContent: 'center', alignItems: 'center', padding: spacing.lg,
  },
  selectInner: { width: '100%', maxWidth: 400, alignItems: 'center' },
  selectTitle: {
    fontFamily: fonts.serif, fontSize: 24, color: colors.text,
    textAlign: 'center', marginBottom: spacing.sm,
  },
  selectSub: {
    fontFamily: fonts.sans, fontSize: 15, color: colors.textSoft,
    textAlign: 'center', marginBottom: spacing.xl, lineHeight: 22,
  },
  modeCard: {
    flexDirection: 'row', alignItems: 'center', width: '100%',
    padding: spacing.lg, backgroundColor: colors.surface,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.subtle12,
    marginBottom: 12,
  },
  modeCardPressed: { borderColor: colors.accent, backgroundColor: colors.bgLight },
  modeIcon: { marginRight: spacing.md },
  introIcon: { marginBottom: spacing.lg },
  modeText: { flex: 1 },
  modeTitle: { fontFamily: fonts.serif, fontSize: 18, color: colors.text, marginBottom: 2 },
  modeDesc: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSoft },


  // First screen
  startScreen: { flex: 1, backgroundColor: colors.bg },
  startContent: {
    flexGrow: 1, justifyContent: 'center',
    paddingTop: 72, paddingHorizontal: spacing.md, paddingBottom: spacing.lg,
  },
  choiceContent: { paddingTop: 0 },
  startInner: { width: '100%', maxWidth: 480, alignSelf: 'center', alignItems: 'center' },
  startTitle: {
    fontFamily: fonts.serif, fontSize: 28, lineHeight: 36, color: colors.text,
    textAlign: 'center', marginTop: spacing.lg,
  },
  startSub: {
    fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.textSoft,
    textAlign: 'center', marginTop: spacing.sm, marginBottom: spacing.lg, paddingHorizontal: spacing.sm,
  },
  tiles: { flexDirection: 'row', gap: 12, width: '100%' },
  tile: {
    flex: 1, padding: spacing.md, borderRadius: radius.lg, overflow: 'hidden',
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.subtle12,
  },
  tilePressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  tileTitle: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 27, color: colors.text, marginTop: spacing.lg },
  tileDesc: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSoft, marginTop: 4 },
  startRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%', marginTop: 12,
    paddingVertical: 14, paddingHorizontal: spacing.md, borderRadius: radius.lg,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.subtle12,
  },
  startRowDesc: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSoft },
  startRowArrow: { fontFamily: fonts.sans, fontSize: 24, color: colors.textMuted },
  historyLink: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md, marginTop: spacing.sm },
  historyBtnText: { fontFamily: fonts.sans, fontSize: 13, color: colors.accentText, fontWeight: '600' },

  // Narrow
  narrowContainer: { flex: 1, backgroundColor: colors.bg },
  narrowScroll: { paddingBottom: spacing.xl },
  questionArea: { paddingHorizontal: spacing.md },

  // Segment bar (sticky on the phone questions: opaque so they slide under it)
  segmentSection: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  barSticky: { backgroundColor: colors.bg, zIndex: 1 },

  // Top bar
  quizTopBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: spacing.xxl + spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.xs,
  },
  quizBackBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  quizBackBtnText: { fontFamily: fonts.sans, fontSize: 28, color: colors.text, lineHeight: 32 },
  subjectTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  quizTopBarTitle: { fontFamily: fonts.serif, fontSize: 16, color: colors.text },

  // Progress
  progressTrack: { height: 3, backgroundColor: colors.subtle06 },
  progressFill: { height: 3, borderRadius: 2 },
  progressCaption: {
    fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted,
    textAlign: 'center', marginTop: 4, letterSpacing: 0.3,
  },
  modeCardLocked: { backgroundColor: 'transparent' },
  lockedFade: { opacity: 0.45 },
  levelUpCard: {
    marginHorizontal: spacing.md, marginTop: spacing.md, marginBottom: spacing.xs, padding: spacing.md,
    borderRadius: radius.md, backgroundColor: colors.accentSoft,
    borderWidth: 1, borderColor: colors.accentMedium,
  },
  levelUpTitle: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '700', color: colors.accentText },
  levelUpBody: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.text, marginTop: 4 },
  nudgeCard: {
    marginHorizontal: spacing.md, marginTop: spacing.md, padding: spacing.md,
    borderRadius: radius.md, backgroundColor: colors.accentSoft,
    borderWidth: 1, borderColor: colors.accentMedium,
  },
  nudgeText: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.text },
  nudgeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  nudgeCta: {
    minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.lg,
    backgroundColor: colors.accentStrong, borderRadius: radius.full,
  },
  nudgeCtaText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '700', color: colors.white },
  nudgeLater: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md },
  nudgeLaterText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted },
  crossCombined: {
    marginHorizontal: spacing.lg, marginTop: spacing.lg, padding: spacing.md,
    borderRadius: radius.md, backgroundColor: colors.accentSoft,
    borderWidth: 1, borderColor: colors.accentMedium, alignItems: 'center',
  },
  crossCombinedLabel: {
    fontFamily: fonts.sans, fontSize: 11, fontWeight: '700', letterSpacing: 1,
    textTransform: 'uppercase', color: colors.accentText,
  },
  crossCombinedValue: { fontFamily: fonts.serif, fontSize: 20, color: colors.text, marginTop: 4, textAlign: 'center' },
  crossCombinedKicker: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSoft, marginTop: 4, textAlign: 'center' },
  childNotice: {
    marginHorizontal: spacing.md, marginTop: spacing.sm,
    padding: spacing.md, borderRadius: radius.md,
    backgroundColor: colors.accentSoft, borderWidth: 1, borderColor: colors.accentMedium,
  },
  childNoticeText: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSoft },
  rulesCard: { marginHorizontal: spacing.md, marginTop: spacing.sm },
  navHint: {
    fontFamily: fonts.sans, fontSize: 12, color: colors.accentText, fontWeight: '600',
    textAlign: 'center', paddingHorizontal: spacing.md, marginBottom: spacing.xs,
  },
  scrollFlex: { flex: 1 },
  scrollContent: { paddingBottom: spacing.xxl },

  skipBtn: { padding: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  skipBtnText: {
    fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted,
    textDecorationLine: 'underline',
  },

  // Nav row (Précédent / Suivant)
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  navBtn: {
    paddingVertical: spacing.sm, paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    minWidth: 100, alignItems: 'center', justifyContent: 'center',
  },
  navBtnPrimary: {
    backgroundColor: colors.accent,
  },
  navBtnPrimaryText: {
    fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.white,
  },
  navBtnGhost: {
    backgroundColor: 'transparent',
    borderWidth: 1, borderColor: colors.border,
  },
  navBtnGhostText: {
    fontFamily: fonts.sans, fontSize: 14, color: colors.textSoft,
  },

  // Save Profile
  saveContainer: { flex: 1, backgroundColor: colors.bg },
  saveContent: { paddingBottom: spacing.xxl + spacing.xl },
  saveTitle: {
    fontFamily: fonts.serif, fontSize: 22, color: colors.text,
    paddingHorizontal: spacing.lg, marginTop: spacing.md, marginBottom: spacing.sm,
  },
  saveSub: {
    fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted,
    paddingHorizontal: spacing.lg, marginBottom: spacing.lg, lineHeight: 19,
  },
  saveSectionLabel: {
    fontFamily: fonts.sans, fontSize: 11, fontWeight: '700',
    color: colors.accentText, letterSpacing: 0.8, textTransform: 'uppercase',
    paddingHorizontal: spacing.lg, marginBottom: spacing.sm,
  },
  saveProfileCard: {
    marginHorizontal: spacing.lg, marginBottom: spacing.sm,
    padding: spacing.md, backgroundColor: colors.surface,
    borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border,
  },
  saveProfileCardActive: { borderColor: colors.accent, backgroundColor: colors.accentFill },
  saveProfileName: { fontFamily: fonts.serif, fontSize: 16, color: colors.text },
  saveProfileMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted, marginTop: 2 },

  saveInput: {
    marginHorizontal: spacing.lg, marginBottom: spacing.md,
    padding: spacing.md, backgroundColor: colors.surface,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    fontFamily: fonts.sans, fontSize: 14, color: colors.text,
  },
  saveInputWithHint: { marginBottom: spacing.xs },
  saveHint: {
    fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textMuted,
    paddingHorizontal: spacing.lg, marginBottom: spacing.md,
  },

  saveBtn: {
    marginHorizontal: spacing.lg, marginTop: spacing.md,
    backgroundColor: colors.accent, padding: spacing.md,
    borderRadius: radius.md, alignItems: 'center',
  },
  saveBtnText: { fontFamily: fonts.sans, fontSize: 15, fontWeight: '700', color: colors.white },

  // History
  historyEmpty: {
    textAlign: 'center', padding: spacing.xl,
    fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted,
  },
  historyCard: {
    marginHorizontal: spacing.md, marginBottom: spacing.md,
    backgroundColor: colors.surface, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, padding: spacing.md,
  },
  historyCardHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: spacing.md, paddingBottom: spacing.sm,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  historyCardName: { fontFamily: fonts.serif, fontSize: 20, color: colors.text },
  historyCardHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  historyCardAge: { fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
  historyDeleteBtn: { padding: 4 },
  historyDeleteIcon: { fontSize: 16 },
  historyEntry: {
    flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.sm,
    borderBottomWidth: 0.5, borderBottomColor: colors.border,
  },
  historyDot: { width: 12, height: 12, borderRadius: 6, marginTop: 4 },
  historyEntryDate: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  historyEntryType: { fontFamily: fonts.serif, fontSize: 14, color: colors.text, marginTop: 2 },
  historyEntryPercent: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted, marginTop: 2 },
  historyEntryNote: { fontFamily: fonts.serifItalic, fontSize: 12, color: colors.textSoft, marginTop: 4 },
  historyEvolution: {
    fontFamily: fonts.sans, fontSize: 13, color: colors.accentText,
    fontWeight: '600', marginTop: spacing.sm, textAlign: 'center',
  },

  // Second avis
  secondCta: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    marginHorizontal: spacing.lg, marginTop: spacing.lg, marginBottom: spacing.sm,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.accent, borderLeftWidth: 4,
    borderRadius: radius.md, paddingVertical: spacing.md, paddingHorizontal: spacing.lg,
  },
  secondCtaText: { fontFamily: fonts.sans, fontSize: 15, fontWeight: '700', color: colors.accentText },
  secondCtaHint: { fontFamily: fonts.sans, fontSize: 12.5, color: colors.textMuted, marginTop: 3 },
  secondCtaArrow: { fontFamily: fonts.sans, fontSize: 26, color: colors.accentText, lineHeight: 28 },
  cmpRow: {
    backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1,
    borderColor: colors.border, padding: spacing.md, gap: 6,
  },
  cmpType: { fontFamily: fonts.serif, fontSize: 15, color: colors.text, marginBottom: 2 },
  cmpBarLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cmpBarLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted, width: 64 },
  cmpTrack: { flex: 1, height: 8, backgroundColor: colors.subtle06, borderRadius: 4, overflow: 'hidden' },
  cmpFill: { height: 8, borderRadius: 4 },
  cmpPct: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted, width: 36, textAlign: 'right' },
});
