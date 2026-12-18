import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, Pressable, StyleSheet,
  useWindowDimensions, TextInput, Alert, Animated,
} from 'react-native';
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
  buildInstinctGroups, buildTriptychGroups, scoreInstincts, scoreTriptych, stepsToSave,
  type DeepenAnswers, type DeepenGroup, type DeepenKind, type Deepening,
} from '../../constants/deepen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AdaptiveResult } from '../../hooks/useAdaptiveQuiz';
import { TYPES as TYPES_V3 } from '../../constants/quiz_v3';
import type { QuizSubject, EnneaType } from '../../constants/quiz_v3';
import { useT, getTypeText } from '../../i18n';
import { hapticLight, hapticSuccess } from '../../utils/haptics';
import { focusOn, noArrow, sayAfter } from '../../utils/a11y';
import { consumeSecondOpinion, consumeProcheMode, consumeNewTest } from '../../constants/quizIntent';
import { useLevel, isUnlocked, recordTypedPerson, type Level } from '../../constants/levels';
import DetectiveRules from '../../components/DetectiveRules';
import { deName } from '../../utils/frenchName';
import { requireAccount, openSignIn } from '../../constants/authGate';
import TabScrollView from '../../components/TabScrollView';
import { EnneagramEmblem } from '../../components/EnneagramCircle';
import AppIcon, { type AppIconName } from '../../components/AppIcon';
import { FigureDisc } from '../../components/Figure';
import { Part, Pill, TypeDisc } from '../../components/PageParts';
import { CLOSE, PEOPLE } from '../../constants/rooms';

// You first: it is where Home says to start.
const SUBJECTS: { key: 'self' | 'enfant' | 'proche'; drawing: string; tint: string; titleKey: string; descKey: string; shortKey: string }[] = [
  { key: 'self',   drawing: PEOPLE.self,  tint: colors.accent, titleKey: 'subject.selfTitle',   descKey: 'subject.selfDesc',   shortKey: 'subject.selfShort' },
  { key: 'enfant', drawing: PEOPLE.child, tint: typeColor(5),  titleKey: 'subject.childTitle',  descKey: 'subject.childDesc',  shortKey: 'subject.childShort' },
  { key: 'proche', drawing: PEOPLE.close, tint: typeColor(4),  titleKey: 'subject.procheTitle', descKey: 'subject.procheDesc', shortKey: 'subject.procheShort' },
];

/** Top bar title: who the test is about. */
const subjectTitle = (icon: AppIconName, title: string) => (
  <View style={styles.subjectTitle}>
    <AppIcon name={icon} size={22} />
    <Text style={styles.quizTopBarTitle}>{title}</Text>
  </View>
);

/** Where the result starts on screen, under the title and the progress bar. */
const RESULT_TOP = 130;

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
      // After the result, which is read first.
      sayAfter(`${t('levels.openedTitle', { n: opened })}. ${levelBody(opened)}`);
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
  const [deepening, setDeepening] = useState<{ for: typeof result; kind: DeepenKind; groups: DeepenGroup[] } | null>(null);
  const startDeepening = (kind: DeepenKind) => {
    if (!result || !ageBand) return;
    hapticLight();
    // A combined view (regard croisé) holds shares of 100, a test about 12 points.
    const base: Record<number, number> = {};
    result.allScores.forEach((s) => { base[s.type] = s.score * (result.combined ? 0.12 : 1); });
    setDeepening({
      for: result, kind,
      groups: kind === 'instinct'
        ? buildInstinctGroups(ageBand)
        : buildTriptychGroups(result.topType, ageBand, base),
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
        focusOn(deepCardRef.current);
      });
    });
  };
  const finishDeepening = (kind: DeepenKind, groups: DeepenGroup[], answers: DeepenAnswers) => {
    leaveDeepening();
    if (!result) return;
    const added: Deepening = kind === 'instinct'
      ? scoreInstincts(groups, answers) : scoreTriptych(result.topType, groups, answers);
    setDeepState({ for: result, steps: { ...(deep ?? {}), ...added } });
    hapticSuccess();
    sayAfter(
      added.instinctEven ? t('deepen.instinct.even')
        : added.triptychEven ? t('deepen.triptych.even')
        : added.instincts ? `${t('deepen.instinct.kicker')}, ${instinctName(added.instincts[0], locale)}`
          : `${t('deepen.triptych.kicker')}, ${(added.triptych ?? []).join(', ')}`,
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
  const resultTop = useRef<React.ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (phase === 'questions') {
      Animated.timing(barAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    }
  }, [phase, barAnim]);
  useEffect(() => {
    if (phase === 'result') {
      resultAnim.setValue(0);
      Animated.timing(resultAnim, { toValue: 1, duration: 450, useNativeDriver: true }).start(({ finished }) => {
        if (finished) focusOn(resultTop.current);
      });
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

          {/* Three discs on one thread. Typing someone close opens at level 2
              (after a first test): shown greyed before, with what opens it. */}
          <View style={styles.trio}>
            <View style={styles.trioThread} />
            {SUBJECTS.map((s) => {
              const closed = s.key === 'proche' && !isUnlocked('proche', level);
              const desc = t(closed ? 'locked.procheHint' : s.shortKey);
              return (
                <Pressable
                  key={s.key}
                  disabled={closed}
                  onPress={() => { hapticLight(); if (s.key === 'proche') goToProcheMode(); else selectSubject(s.key); }}
                  accessibilityRole="button"
                  accessibilityState={{ disabled: closed }}
                  accessibilityLabel={`${t(s.titleKey)}. ${closed ? desc : t(s.descKey)}`}
                  style={({ pressed }) => [styles.who, pressed && styles.whoPressed]}
                >
                  <FigureDisc drawing={s.drawing} color={closed ? colors.bgLight : s.tint} size={96} style={closed && styles.whoClosed} />
                  <Text style={[styles.whoTitle, closed && { color: colors.textMuted }]} maxFontSizeMultiplier={1.5}>{t(s.titleKey)}</Text>
                  <Text style={styles.whoDesc} maxFontSizeMultiplier={1.5}>{desc}</Text>
                </Pressable>
              );
            })}
          </View>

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
    const ways = [
      { subject: 'proche-self', drawing: CLOSE.answers, tint: typeColor(4), title: t('proche.selfTitle'), desc: t('proche.selfDesc') },
      { subject: 'proche-obs', drawing: CLOSE.observe, tint: typeColor(9), title: t('proche.obsTitle'), desc: t('proche.obsDesc') },
    ] as const;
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
            <View style={[styles.trio, styles.pair]}>
              <View style={[styles.trioThread, styles.pairThread]} />
              {ways.map((w) => (
                <Pressable
                  key={w.subject}
                  onPress={() => { hapticLight(); selectSubject(w.subject); }}
                  accessibilityRole="button"
                  accessibilityLabel={`${w.title}. ${w.desc}`}
                  style={({ pressed }) => [styles.who, pressed && styles.whoPressed]}
                >
                  <FigureDisc drawing={w.drawing} color={w.tint} size={120} />
                  <Text style={styles.whoTitle} maxFontSizeMultiplier={1.5}>{w.title}</Text>
                  <Text style={styles.whoDesc} maxFontSizeMultiplier={1.5}>{w.desc}</Text>
                </Pressable>
              ))}
            </View>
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
      <TabScrollView style={styles.selectContainer} contentContainerStyle={styles.introContent} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <FigureDisc drawing={CLOSE.pass} color={typeColor(4)} size={136} style={styles.introDisc} />
          <Text style={styles.selectTitle}>{t('second.introTitle')}</Text>
          <Text style={styles.selectSub}>{t('second.introBody')}</Text>
          <Pill label={t('second.introStart')} onPress={() => { hapticLight(); beginSecondQuestions(); }} />
          <Later label={t('second.introCancel')} onPress={leaveSecondOpinion} />
        </View>
      </TabScrollView>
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
          <Pressable onPress={leaveSecondOpinion} accessibilityRole="button" accessibilityLabel={t('common.back')} style={styles.quizBackBtn}>
            <Text style={styles.quizBackBtnText}>‹</Text>
          </Pressable>
          {subjectTitle('close', t('subject.procheTitle'))}
          <View style={styles.quizBackBtn} />
        </View>
        <TabScrollView
          key={secondPageIndex}
          style={styles.scrollFlex}
          contentContainerStyle={styles.narrowScroll}
          showsVerticalScrollIndicator={false}
        >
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
                accessibilityRole="button"
                accessibilityLabel={noArrow(last ? t('second.seeResult') : t('quiz.nextPage'))}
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
      <TabScrollView style={styles.selectContainer} contentContainerStyle={styles.introContent} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <FigureDisc drawing={CLOSE.pass} color={typeColor(4)} size={136} style={styles.introDisc} />
          <Text style={styles.selectTitle}>{t('cross.introTitle')}</Text>
          <Text style={styles.selectSub}>{t('cross.introBody')}</Text>
          <Pill label={t('cross.introStart')} onPress={() => { hapticLight(); beginCross(); }} />
          <Later label={t('cross.introCancel')} onPress={cancelCross} />
        </View>
      </TabScrollView>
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
    const { kind, groups } = deepening;
    return (
      <DeepenFlow
        key={kind}
        kind={kind}
        band={ageBand}
        groups={groups}
        onDone={(answers) => finishDeepening(kind, groups, answers)}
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
      <Pressable onPress={handleBack} accessibilityRole="button" accessibilityLabel={t('common.back')} style={styles.quizBackBtn}>
        <Text style={styles.quizBackBtnText}>‹</Text>
      </Pressable>
      {subjectHeader}
      <View style={styles.quizBackBtn} />
    </View>
  );

  // Progression : stepIndex / estimatedTotal
  const progress = Math.min(stepIndex / Math.max(1, estimatedTotal), 0.98);

  const progressBar = (
    <View style={styles.progressTrack}>
      {/* On the result, only the line is left. */}
      {phase === 'questions' && <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />}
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
            <Pressable onPress={goToPrevPage} accessibilityRole="button" accessibilityLabel={t('common.previous')} style={({ pressed }) => [styles.navBtn, styles.navBtnGhost, pressed && { opacity: 0.7 }]}>
              <Text style={styles.navBtnGhostText}>← {t('common.previous')}</Text>
            </Pressable>
          ) : <View style={{ width: 100 }} />}
          <Pressable
            onPress={() => { hapticLight(); advancePage(); }}
            disabled={!canAdvance}
            accessibilityRole="button"
            accessibilityLabel={noArrow(currentPage.kind === 'wing' ? t('quiz.seeProfile') : t('quiz.nextPage'))}
            accessibilityState={{ disabled: !canAdvance }}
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
          <View style={styles.levelUp}>
            <Text style={styles.levelUpTitle}>{t('levels.openedTitle', { n: levelUp.n })}</Text>
            <Text style={styles.levelUpBody}>{levelBody(levelUp.n)}</Text>
          </View>
        )}

        <View ref={resultTop} collapsable={false}>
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
        </View>

        {/* Gentle reminder to create an account (anonymous users only) */}
        {nudgeCount != null && isAnonymousUser() && (
          <Part style={styles.after} text={t('quiz.nudgeText', { n: nudgeCount })}>
            <Pill
              line
              style={styles.nudgeCta}
              label={t('quiz.nudgeCta')}
              onPress={() => {
                setNudgeCount(null);
                if (subject === 'self') openSignIn();
                else requireAccount(goToSaveProfile);
              }}
            />
            <Later label={t('quiz.nudgeLater')} onPress={() => setNudgeCount(null)} />
          </Part>
        )}

        {/* Regard croisé : l'autre parent refait le test de l'enfant */}
        {subject === 'enfant' && !result.combined && (
          <OtherLook title={t('cross.cta')} hint={t('cross.ctaHint')} onPress={startCross} />
        )}

        {/* Second avis : proposé seulement pour l'auto-évaluation */}
        {subject === 'self' && (
          <OtherLook title={t('second.cta')} hint={t('second.ctaHint')} onPress={startSecondOpinion} />
        )}

        {/* Score de confiance (sans bouton "Affiner" — retiré en v3) */}
        <View style={styles.after}><ConfidenceBar confidence={result.confidence} /></View>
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
//  Shared pieces
// ─────────────────────────────────────────────

/** The quiet way out, under a button. */
function Later({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.later, pressed && { opacity: 0.6 }]}>
      <Text style={styles.laterText}>{label}</Text>
    </Pressable>
  );
}

/** Under a result: ask someone else's view. */
function OtherLook({ title, hint, onPress }: { title: string; hint: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => { hapticLight(); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${hint}`}
      style={({ pressed }) => pressed && { opacity: 0.7 }}
    >
      <Part style={[styles.after, styles.look]}>
        <FigureDisc drawing={CLOSE.pass} color={typeColor(4)} size={64} />
        <View style={styles.scrollFlex}>
          <Text style={styles.lookTitle}>{title}</Text>
          <Text style={styles.lookHint}>{hint}</Text>
        </View>
        <Text style={styles.lookArrow}>→</Text>
      </Part>
    </Pressable>
  );
}

/** One type seen by two people: one line each, in the colour of the type. */
function TwoViews({ type, name, views }: { type: number; name: string; views: { label: string; percent: number }[] }) {
  return (
    <View style={styles.views}>
      <TypeDisc type={type} size={56} />
      <View style={styles.scrollFlex}>
        <Text style={styles.viewsName}>{name}</Text>
        {views.map((v) => (
          <View key={v.label} style={styles.view} accessible accessibilityLabel={`${v.label}, ${v.percent}%`}>
            <Text style={styles.viewLabel}>{v.label}</Text>
            <View style={styles.viewTrack}>
              <View style={[styles.viewFill, { width: `${v.percent}%`, backgroundColor: typeColor(type) }]} />
            </View>
            <Text style={styles.viewPercent}>{v.percent}%</Text>
          </View>
        ))}
      </View>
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
        <Pressable onPress={onCancel} accessibilityRole="button" accessibilityLabel={t('common.back')} style={styles.quizBackBtn}>
          <Text style={styles.quizBackBtnText}>‹</Text>
        </Pressable>
      </View>

      <Text style={styles.saveTitle}>{t('saveProfile.title')}</Text>
      <Text style={styles.saveSub}>{t('saveProfile.subtitle')}</Text>

      {existingProfiles.length > 0 && (
        <>
          <Text style={styles.saveSection} accessibilityRole="header">{t('saveProfile.addToExisting')}</Text>
          {existingProfiles.map(p => (
            <Pressable
              key={p.id}
              onPress={() => { setSelectedExisting(p.id); setName(''); setAgeStr(p.age != null ? String(p.age) : ''); }}
              accessibilityRole="radio"
              accessibilityState={{ checked: selectedExisting === p.id }}
              style={({ pressed }) => [styles.person, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.personMark, selectedExisting === p.id && styles.personMarkOn]}>
                {selectedExisting === p.id && <Text style={styles.personCheck}>✓</Text>}
              </View>
              <View style={styles.scrollFlex}>
              <Text style={styles.saveProfileName}>{p.name}</Text>
              <Text style={styles.saveProfileMeta}>
                {p.history.length > 1 ? t('history.nbTests', { n: p.history.length }) : t('history.nbTest', { n: p.history.length })} · {t('history.last', { t: p.history[p.history.length - 1]?.topType })}
              </Text>
              </View>
            </Pressable>
          ))}

          <Text style={styles.saveSection} accessibilityRole="header">{t('saveProfile.createNew')}</Text>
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

      <Pill
        style={styles.pageBtn}
        label={t('saveProfile.save')}
        disabled={!canSave}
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
      />
      <Later label={t('common.cancel')} onPress={onCancel} />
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
        <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel={t('common.back')} style={styles.quizBackBtn}>
          <Text style={styles.quizBackBtnText}>‹</Text>
        </Pressable>
        <Text style={styles.quizTopBarTitle}>{t('history.title')}</Text>
        <View style={styles.quizBackBtn} />
      </View>

      {profiles.length === 0 ? (
        <Text style={styles.historyEmpty}>{t('history.empty')}</Text>
      ) : (
        profiles.map((p, i) => (
          <Part key={p.id} style={[styles.historyPerson, i === 0 && styles.historyFirst]}>
            <View style={styles.historyHead}>
              <Text style={styles.historyName} accessibilityRole="header">{p.name}</Text>
              {p.age !== undefined && <Text style={styles.historyMeta}>{t('subject.yearsOld', { n: p.age })}</Text>}
              <Pressable
                onPress={() => Alert.alert(
                  t('history.deleteTitle'),
                  t('history.deleteBody', { name: p.name, deName: deName(p.name) }),
                  [
                    { text: t('common.cancel'), style: 'cancel' },
                    { text: t('history.deleteAction'), style: 'destructive', onPress: () => onDelete(p.id) },
                  ],
                )}
                accessibilityRole="button"
                accessibilityLabel={`${t('history.deleteAction')} ${p.name}`}
                style={({ pressed }) => [styles.historyDelete, pressed && { opacity: 0.6 }]}
              >
                <Text style={styles.laterText}>{t('history.deleteAction')}</Text>
              </Pressable>
            </View>

            {/* Their tests, from the first to the last, on one thread */}
            {p.history.map((entry, idx) => {
              const v3 = TYPES_V3[entry.topType as EnneaType];
              const typeName = v3 ? getTypeText(v3, 'name', locale) : (TYPES[entry.topType - 1]?.name ?? '');
              return (
                <View key={idx} style={styles.historyEntry}>
                  {idx < p.history.length - 1 && <View style={styles.historyThread} />}
                  <TypeDisc type={entry.topType} size={48} />
                  <View style={styles.scrollFlex}>
                    <Text style={styles.historyType}>
                      {t('result.type')} {entry.topType}{entry.wingType ? `w${entry.wingType}` : ''} · {typeName}
                    </Text>
                    <Text style={styles.historyMeta}>
                      {new Date(entry.date).toLocaleDateString(dateLocale, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </Text>
                    <Text style={styles.historyMeta}>
                      {t('history.vsSecond', { p: entry.topPercent, q: entry.secondPercent, t: entry.secondType })}
                    </Text>
                    {entry.note && <Text style={styles.historyNote}>{locale === 'en' ? `"${entry.note}"` : `« ${entry.note} »`}</Text>}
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
          </Part>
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

      <View style={styles.pageBlock}>
        {shown.map((ty) => (
          <TwoViews
            key={ty}
            type={ty}
            name={`${t('result.type')} ${ty} · ${nameOf(ty)}`}
            views={[
              { label: t('cross.firstLabel'), percent: pct(first, ty) },
              { label: t('cross.secondLabel'), percent: pct(other, ty) },
            ]}
          />
        ))}

        <Part title={t('cross.combinedLabel')}>
          {hesitant && <Text style={styles.combinedKicker}>{t('twoTracks.kicker')}</Text>}
          {(hesitant ? [combined.topType, combined.secondType] : [combined.topType]).map((ty) => (
            <View key={ty} style={styles.combined}>
              <TypeDisc type={ty} size={56} />
              <Text style={styles.combinedName}>
                {hesitant
                  ? `${t('result.type')} ${ty} · ${nameOf(ty)}`
                  : t('cross.combinedValue', { t: ty, w: combined.wingType, name: nameOf(ty) })}
              </Text>
            </View>
          ))}
        </Part>
      </View>

      <Pill style={styles.pageBtn} label={t('cross.save')} onPress={onSave} />
      <Later label={t('cross.done')} onPress={onDone} />
    </TabScrollView>
  );
}

function SecondResultScreen({ sr, onDone }: { sr: SecondOpinionResult; onDone: () => void }) {
  const { t, locale } = useT();
  const agree = sr.agree;
  return (
    <TabScrollView style={styles.saveContainer} contentContainerStyle={styles.saveContent}>
      <View style={styles.quizTopBar}>
        <Pressable onPress={onDone} accessibilityRole="button" accessibilityLabel={t('common.back')} style={styles.quizBackBtn}>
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

      <View style={styles.pageBlock}>
        {sr.candidates.map((c) => {
          const v3 = TYPES_V3[c.type as EnneaType];
          const name = v3 ? getTypeText(v3, 'name', locale) : (TYPES[c.type - 1]?.name ?? '');
          return (
            <TwoViews
              key={c.type}
              type={c.type}
              name={`${t('result.type')} ${c.type} · ${name}`}
              views={[
                { label: t('second.youLabel'), percent: c.selfPercent },
                { label: t('second.themLabel'), percent: c.obsPercent },
              ]}
            />
          );
        })}
      </View>

      <Pill style={styles.pageBtn} label={t('second.done')} onPress={onDone} />
    </TabScrollView>
  );
}

// ─────────────────────────────────────────────
//  STYLES
// ─────────────────────────────────────────────

const styles = StyleSheet.create({
  selectContainer: { flex: 1, backgroundColor: colors.bg },
  introContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  intro: { width: '100%', maxWidth: 400, alignItems: 'center' },
  selectTitle: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 35, color: colors.text, textAlign: 'center', marginBottom: spacing.sm },
  selectSub: {
    fontFamily: fonts.sans, fontSize: 15, color: colors.textSoft,
    textAlign: 'center', marginBottom: spacing.xl, lineHeight: 22,
  },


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
  trio: { flexDirection: 'row', width: '100%', marginTop: spacing.sm },
  trioThread: { position: 'absolute', top: 48, left: '17%', right: '17%', height: 1, backgroundColor: colors.subtle25 },
  who: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  whoPressed: { opacity: 0.8, transform: [{ scale: 0.97 }] },
  whoClosed: { borderWidth: 1, borderColor: colors.subtle25 },
  pair: { gap: spacing.md },
  pairThread: { top: 60, left: '25%', right: '25%' },
  introDisc: { marginBottom: spacing.lg },
  whoTitle: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 25, color: colors.text, textAlign: 'center', marginTop: 12 },
  whoDesc: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSoft, textAlign: 'center', marginTop: 2 },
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
  progressTrack: { height: 1, backgroundColor: colors.subtle25 },
  progressFill: { height: 3, marginTop: -1, borderRadius: 1.5, backgroundColor: colors.accent },
  levelUpTitle: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 26, color: colors.accentText, textAlign: 'center' },
  levelUpBody: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.textSoft, marginTop: 2, textAlign: 'center' },
  nudgeCta: { marginTop: spacing.md },
  childNotice: { marginHorizontal: spacing.sm, marginTop: spacing.sm, paddingLeft: 12, borderLeftWidth: 3, borderLeftColor: colors.accent },
  childNoticeText: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.textSoft },
  rulesCard: {
    marginHorizontal: spacing.sm, marginTop: spacing.sm, paddingHorizontal: 0,
    backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0,
  },
  navHint: {
    fontFamily: fonts.sans, fontSize: 12, color: colors.accentText, fontWeight: '600',
    textAlign: 'center', paddingHorizontal: spacing.md, marginBottom: spacing.xs,
  },
  scrollFlex: { flex: 1 },
  scrollContent: { paddingBottom: spacing.xxl },


  // Nav row (Précédent / Suivant)
  navRow: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.sm, paddingVertical: spacing.md, gap: spacing.sm,
  },
  navBtn: {
    minHeight: 46, minWidth: 100, paddingHorizontal: spacing.lg, borderRadius: 23,
    alignItems: 'center', justifyContent: 'center',
  },
  navBtnPrimary: { backgroundColor: colors.accentStrong },
  navBtnPrimaryText: { fontFamily: fonts.sans, fontSize: 15, fontWeight: '700', color: colors.white },
  navBtnGhost: { paddingHorizontal: spacing.md, borderWidth: 1, borderColor: colors.subtle25 },
  navBtnGhostText: {
    fontFamily: fonts.sans, fontSize: 14, color: colors.textSoft,
  },

  // Save Profile
  saveContainer: { flex: 1, backgroundColor: colors.bg },
  saveContent: { paddingBottom: spacing.xxl + spacing.xl },
  saveTitle: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 35, color: colors.text, paddingHorizontal: spacing.lg, marginTop: spacing.md, marginBottom: spacing.sm },
  saveSub: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.textSoft, paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  saveProfileName: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 25, color: colors.text },
  saveProfileMeta: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSoft },

  saveInput: {
    marginHorizontal: spacing.lg, marginBottom: spacing.md, minHeight: 50,
    borderBottomWidth: 1, borderBottomColor: colors.textMuted,
    fontFamily: fonts.sans, fontSize: 17, color: colors.text,
  },
  saveInputWithHint: { marginBottom: spacing.xs },
  saveHint: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSoft, paddingHorizontal: spacing.lg, marginBottom: spacing.md },


  // History
  historyEmpty: { textAlign: 'center', padding: spacing.xl, fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.textSoft },
  historyEntry: { flexDirection: 'row', gap: spacing.md, paddingBottom: spacing.md },
  historyEvolution: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.textSoft },

  historyPerson: { marginHorizontal: spacing.lg },
  historyFirst: { marginTop: 0, borderTopWidth: 0 },
  historyHead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, marginTop: -12, marginBottom: spacing.sm },
  historyName: { flexShrink: 1, fontFamily: fonts.serif, fontSize: 22, lineHeight: 30, color: colors.text },
  historyDelete: { marginLeft: 'auto', minHeight: 44, justifyContent: 'center' },
  historyThread: { position: 'absolute', left: 24, top: 48, bottom: 0, width: 1, backgroundColor: colors.subtle25 },
  historyType: { fontFamily: fonts.serif, fontSize: 17, lineHeight: 24, color: colors.text },
  historyMeta: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSoft },
  historyNote: { fontFamily: fonts.serifItalic, fontSize: 15, lineHeight: 22, color: colors.textSoft, marginTop: 4 },

  // Shared by the screens around the test
  later: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md, marginTop: spacing.xs },
  laterText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textSoft, textDecorationLine: 'underline' },
  pageBtn: { alignSelf: 'auto', marginHorizontal: spacing.lg, marginTop: spacing.lg },
  pageBlock: { paddingHorizontal: spacing.lg },
  saveSection: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 26, color: colors.text, paddingHorizontal: spacing.lg, marginTop: spacing.md, marginBottom: spacing.xs },
  person: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: spacing.lg, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.subtle12 },
  personMark: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: colors.textMuted, alignItems: 'center', justifyContent: 'center' },
  personMarkOn: { backgroundColor: colors.accentStrong, borderColor: colors.accentStrong },
  personCheck: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '700', color: colors.white },

  // Under the result
  levelUp: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  after: { marginHorizontal: spacing.sm },
  look: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  lookTitle: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 25, color: colors.text },
  lookHint: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSoft, marginTop: 2 },
  lookArrow: { fontFamily: fonts.sans, fontSize: 20, color: colors.accentText },

  // Two views of the same person
  views: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  viewsName: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 25, color: colors.text, marginBottom: 2 },
  view: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 24 },
  viewLabel: { width: 88, fontFamily: fonts.sans, fontSize: 13, color: colors.textSoft },
  viewTrack: { flex: 1, height: 1, backgroundColor: colors.subtle25 },
  viewFill: { height: 3, marginTop: -1, borderRadius: 1.5 },
  viewPercent: { width: 44, textAlign: 'right', fontFamily: fonts.sans, fontSize: 13, color: colors.textSoft },
  combinedKicker: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.textSoft },
  combined: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm },
  combinedName: { flex: 1, fontFamily: fonts.serif, fontSize: 19, lineHeight: 26, color: colors.text },
});
