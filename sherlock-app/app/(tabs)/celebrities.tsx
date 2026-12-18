import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, Animated, Modal, Pressable, ScrollView, StyleSheet, Text, View,
  type StyleProp, type ViewStyle,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { colors, fonts, spacing, radius } from '../../constants/theme';
import {
  FICHES, RANKS, TYPE_NAMES, FUN_FACTS,
  type EnqueteCase, type CitationCase, type FauxAmisCase, type DetailCase,
} from '../../constants/dossiers';
import {
  RANKS_EN, TYPE_NAMES_EN, FICHES_EN, CASES_EN, FUN_FACTS_EN,
  type EnqueteCaseEn, type CitationCaseEn, type FauxAmisCaseEn, type DetailCaseEn,
} from '../../i18n/dossiers_en';
import { useDossier, getRankInfo, type PlayState, type RankInfo } from '../../hooks/useDossier';
import { trackScreen } from '../../constants/firebase';
import { useT, type Locale } from '../../i18n';
import JournalCard from '../../components/JournalCard';
import { hapticSuccess, hapticError } from '../../utils/haptics';
import { sayAfter, useFirstFocus } from '../../utils/a11y';
import { withLevelGate } from '../../components/LockedFeature';
import TabScrollView from '../../components/TabScrollView';
import { FigureDisc } from '../../components/Figure';
import { Part, Pill, TypeDisc } from '../../components/PageParts';
import { typeColor } from '../../constants/data';
import { DETECTIVES } from '../../constants/rooms';

// ── Locale-aware lookups (field-level fallback) ──
// In EN, prefer the EN translation; if a field is missing, fall back to FR.

function getFicheLocalized(id: string, locale: Locale) {
  const fr = FICHES.find(f => f.id === id);
  if (!fr) return null;
  const en = locale === 'en' ? FICHES_EN[id] : null;
  return {
    ...fr,
    name:        en?.name        ?? fr.name,
    quote:       en?.quote       ?? fr.quote,
    quoteSource: en?.quoteSource ?? fr.quoteSource,
    coreFear:    en?.coreFear    ?? fr.coreFear,
    coreDesire:  en?.coreDesire  ?? fr.coreDesire,
    whyThisType: en?.whyThisType ?? fr.whyThisType,
  };
}

// ── 2-letter monogram ──
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getTypeName(typeNum: number, locale: Locale): string {
  if (locale === 'en' && TYPE_NAMES_EN[typeNum]) return TYPE_NAMES_EN[typeNum];
  return TYPE_NAMES[typeNum];
}

function getRankTitle(title: string, id: number, locale: Locale): string {
  if (locale === 'en' && RANKS_EN[id]) return RANKS_EN[id];
  return title;
}

function getCaseLocalized<C extends EnqueteCase | CitationCase | FauxAmisCase | DetailCase>(
  cas: C,
  locale: Locale,
): C {
  if (locale !== 'en') return cas;
  const en = CASES_EN[cas.id];
  if (!en) return cas;
  if (cas.format === 'enquete') {
    const eEn = en as EnqueteCaseEn;
    return {
      ...cas,
      indices: eEn.indices ?? cas.indices,
      explanation: eEn.explanation ?? cas.explanation,
    } as C;
  }
  if (cas.format === 'citation') {
    const cEn = en as CitationCaseEn;
    return {
      ...cas,
      quote: cEn.quote ?? cas.quote,
      author: cEn.author ?? cas.author,
      explanation: cEn.explanation ?? cas.explanation,
    } as C;
  }
  if (cas.format === 'faux_amis') {
    const fEn = en as FauxAmisCaseEn;
    return {
      ...cas,
      descA: fEn.descA ?? cas.descA,
      descB: fEn.descB ?? cas.descB,
      keyDiff: fEn.keyDiff ?? cas.keyDiff,
    } as C;
  }
  if (cas.format === 'detail') {
    const dEn = en as DetailCaseEn;
    return {
      ...cas,
      scene: dEn.scene ?? cas.scene,
      keyDetail: dEn.keyDetail ?? cas.keyDetail,
      explanation: dEn.explanation ?? cas.explanation,
    } as C;
  }
  return cas;
}

function getFunFactLocalized(id: string, locale: Locale): string | undefined {
  if (locale === 'en' && FUN_FACTS_EN[id]) return FUN_FACTS_EN[id];
  return FUN_FACTS[id];
}

// ─────────────────────────────────────────────
//  Shared pieces
// ─────────────────────────────────────────────

const quoted = (text: string, locale: Locale) => (locale === 'fr' ? `« ${text} »` : `“${text}”`);

/** `quiet`: the page has something better for VoiceOver to start with. */
function ScreenTop({ title, onBack, right, quiet = false }: { title: string; onBack: () => void; right?: string; quiet?: boolean }) {
  const { t } = useT();
  const head = useFirstFocus<React.ComponentRef<typeof Text>>(!quiet);
  return (
    <View style={styles.top}>
      <Pressable onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel={t('common.back')}>
        <Text style={styles.backText}>‹</Text>
      </Pressable>
      <Text ref={head} style={styles.topTitle} accessibilityRole="header" maxFontSizeMultiplier={1.5}>{title}</Text>
      <Text style={styles.topRight} maxFontSizeMultiplier={1.3}>{right}</Text>
    </View>
  );
}

/**
 * The possible answers. Before the answer, the one picked stays lit; once
 * `answer` is given, the right one does, with a check mark, and a wrong pick
 * keeps a cross.
 */
function TypeChoices({ types, picked = null, answer = null, onPick }: {
  types: number[]; picked?: number | null; answer?: number | null; onPick: (type: number) => void;
}) {
  const { t, locale } = useT();
  const lit = answer ?? picked;
  return (
    <View style={styles.choices}>
      {types.map((type) => {
        const name = getTypeName(type, locale);
        const missed = answer !== null && picked === type && picked !== answer;
        return (
          <Pressable
            key={type}
            onPress={() => onPick(type)}
            disabled={lit !== null}
            accessibilityRole="button"
            accessibilityLabel={answer === type ? `${name}. ${t('dossiers.a11yRight')}` : missed ? `${name}. ${t('dossiers.a11yMissed')}` : name}
            accessibilityState={{ disabled: lit !== null, selected: picked === type }}
            style={({ pressed }) => [
              styles.choice, types.length === 2 && styles.choiceHalf,
              lit !== null && lit !== type && (missed ? styles.missed : styles.faded), pressed && styles.pressed,
            ]}
          >
            <TypeDisc type={type} size={76} />
            <Text style={[styles.choiceName, lit === type && styles.choiceNameLit]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} maxFontSizeMultiplier={1.3}>
              {answer === type ? `✓ ${name}` : missed ? `✗ ${name}` : name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ── Rank: the stops of one thread ──
function SherlockBar({ xp }: { xp: number }) {
  const { t, locale } = useT();
  const info = getRankInfo(xp);
  const at = RANKS.findIndex((r) => r.id === info.current.id);
  const reached = (at + (info.next ? info.progress : 0)) / (RANKS.length - 1);
  const [fill] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(fill, { toValue: reached, duration: 800, useNativeDriver: false }).start();
  }, [reached]);

  const currentTitle = getRankTitle(info.current.title, info.current.id, locale);
  const next = info.next
    ? `${info.next.xpRequired - xp} XP ${t('dossiers.rankUntil')} ${getRankTitle(info.next.title, info.next.id, locale)}`
    : t('dossiers.rankMax');

  // The ranks are the stops of one thread.
  return (
    <View accessible accessibilityLabel={`${t('dossiers.rankCurrent')}${locale === 'fr' ? ' :' : ':'} ${currentTitle}. ${xp} XP. ${next}`}>
      <View style={styles.rankThread}>
        <View style={styles.rankLine} />
        <Animated.View style={[styles.rankLine, styles.rankLineDone, { width: fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
        {RANKS.map((r, i) => (
          <View key={r.id} style={[styles.rankStop, i <= at && styles.rankStopDone, i === at && styles.rankStopNow]} />
        ))}
      </View>
      <View style={styles.rankTexts}>
        <Text style={styles.rankName}>{currentTitle}</Text>
        <Text style={styles.rankNext}>{next}</Text>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────
//  The four kinds of case
// ─────────────────────────────────────────────

function CaseHead({ format, xp }: { format: string; xp: string }) {
  return (
    <View style={styles.caseHead}>
      <Text style={styles.caseFormat}>{format}</Text>
      <Text style={styles.caseXp}>{xp}</Text>
    </View>
  );
}

const ALL_TYPES = [1, 2, 3, 4, 5, 6, 7, 8, 9];

function EnqueteScreen({ cas, playState, onRevealNext, onSubmit }: {
  cas: EnqueteCase; playState: PlayState; onRevealNext: () => void; onSubmit: (type: number) => void;
}) {
  const { t, locale } = useT();
  const { indices, xpValues } = getCaseLocalized(cas, locale);
  const { revealedIndices: shown, answered } = playState;
  const worth = (n: number) => xpValues[Math.min(n, xpValues.length) - 1];
  // The new clue comes above the button: said, or VoiceOver would never know.
  const heard = useRef(shown);
  useEffect(() => {
    if (heard.current === shown) return;
    heard.current = shown;
    sayAfter(indices[shown - 1]);
  }, [shown]);

  return (
    <View>
      <CaseHead format={t('dossiers.formatEnquete')} xp={t('dossiers.xpIfCorrect', { n: worth(shown) })} />

      {/* The clues found so far, along one thread */}
      <View style={styles.clues}>
        {indices.slice(0, shown).map((clue, i) => (
          <View key={i} style={styles.clue}>
            <View style={styles.clueRail}>
              {i < shown - 1 && <View style={styles.clueLine} />}
              <View style={[styles.clueStop, i === shown - 1 && styles.clueStopNow]} />
            </View>
            <Text style={[styles.clueText, i === shown - 1 && styles.clueTextNow]}>{clue}</Text>
          </View>
        ))}
      </View>

      {!answered && shown < indices.length && (
        <Pressable onPress={onRevealNext} accessibilityRole="button" style={({ pressed }) => [styles.more, pressed && styles.pressed]}>
          <Text style={styles.moreText}>{t('dossiers.nextIndice', { n: worth(shown) - worth(shown + 1) })}</Text>
        </Pressable>
      )}

      <Text style={styles.prompt}>{t('dossiers.promptType')}</Text>
      <TypeChoices types={ALL_TYPES} picked={playState.picked} answer={answered ? cas.answer : null} onPick={onSubmit} />
    </View>
  );
}

function CitationScreen({ cas, playState, onSubmit }: {
  cas: CitationCase; playState: PlayState; onSubmit: (type: number) => void;
}) {
  const { t, locale } = useT();
  const { quote, author } = getCaseLocalized(cas, locale);
  // In the order of the types, so that the place says nothing of the answer.
  const options = [cas.answer, ...cas.wrongOptions].sort((a, b) => a - b);

  return (
    <View>
      <CaseHead format={t('dossiers.formatCitation')} xp={t('dossiers.citationXp')} />
      <Text style={styles.quote}>{quoted(quote, locale)}</Text>
      <Text style={styles.source}>{author}</Text>
      <Text style={styles.prompt}>{t('dossiers.promptCitationType')}</Text>
      <TypeChoices types={options} picked={playState.picked} answer={playState.answered ? cas.answer : null} onPick={onSubmit} />
    </View>
  );
}

function FauxAmisScreen({ cas, playState, onSubmit }: {
  cas: FauxAmisCase; playState: PlayState; onSubmit: (side: 'a' | 'b', type: number) => void;
}) {
  const { t, locale } = useT();
  const { descA, descB, keyDiff } = getCaseLocalized(cas, locale);
  const { fauxAmisAnswers, answered } = playState;
  const types = [cas.typeA, cas.typeB].sort((a, b) => a - b);

  return (
    <View>
      <CaseHead format={t('dossiers.formatFauxAmis')} xp={t('dossiers.xpFlat', { n: cas.xp })} />
      <Text style={styles.body}>{t('dossiers.fauxAmisIntro')}</Text>
      {([
        { side: 'a', title: t('dossiers.fauxAmisProfileA'), text: descA, answer: cas.typeA },
        { side: 'b', title: t('dossiers.fauxAmisProfileB'), text: descB, answer: cas.typeB },
      ] as const).map((p) => (
        <View key={p.side}>
          <Part title={p.title} text={p.text} />
          <TypeChoices
            types={types}
            picked={fauxAmisAnswers[p.side]}
            answer={answered ? p.answer : null}
            onPick={(type) => onSubmit(p.side, type)}
          />
        </View>
      ))}
      {answered && <Part title={t('dossiers.keyDiffLabel')} text={keyDiff} />}
    </View>
  );
}

function DetailScreen({ cas, playState, onSubmit }: {
  cas: DetailCase; playState: PlayState; onSubmit: (type: number) => void;
}) {
  const { t, locale } = useT();
  const { scene, keyDetail } = getCaseLocalized(cas, locale);
  const { answered } = playState;
  return (
    <View>
      <CaseHead format={t('dossiers.formatDetail')} xp={t('dossiers.xpFlat', { n: cas.xp })} />
      <Text style={styles.scene}>{scene}</Text>
      <Text style={styles.prompt}>{t('dossiers.promptDetailType')}</Text>
      <TypeChoices types={ALL_TYPES} picked={playState.picked} answer={answered ? cas.answer : null} onPick={onSubmit} />
      {answered && <Part title={t('dossiers.detailKeyLabel')} text={keyDetail} />}
    </View>
  );
}

// ─────────────────────────────────────────────
//  The result of a case
// ─────────────────────────────────────────────

/** Right answer: a ring leaves the disc, once. */
function Ripple({ color, size }: { color: string; size: number }) {
  const [wave] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((still) => {
      if (alive && !still) Animated.timing(wave, { toValue: 1, duration: 900, useNativeDriver: true }).start();
    });
    return () => { alive = false; wave.stopAnimation(); };
  }, [wave]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.ripple, {
        width: size, height: size, borderRadius: size / 2, borderColor: color,
        opacity: wave.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.9, 0] }),
        transform: [{ scale: wave.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }],
      }]}
    />
  );
}

function RevealScreen({ playState, onNext, onViewFiche, onBack, onQuit }: {
  playState: PlayState;
  onNext: () => void;
  onViewFiche: (id: string) => void;
  onBack: () => void;
  onQuit: () => void;
}) {
  const { t, locale } = useT();
  const { correct, xpEarned } = playState;
  useEffect(() => {
    if (correct) hapticSuccess(); else hapticError();
  }, []);
  const verdict = useFirstFocus<React.ComponentRef<typeof View>>();
  const c = getCaseLocalized(playState.currentCase, locale);
  const ficheId = 'ficheId' in c ? c.ficheId : undefined;
  const fiche = ficheId ? getFicheLocalized(ficheId, locale) : null;
  const funFact = ficheId ? getFunFactLocalized(ficheId, locale) : null;
  const types = c.format === 'faux_amis' ? [c.typeA, c.typeB] : [c.answer];
  const size = types.length === 2 ? 104 : 136;

  return (
    <TabScrollView style={styles.fill} contentContainerStyle={styles.page}>
      <ScreenTop quiet title={t('dossiers.headerTraining')} onBack={onBack} />

      <View style={styles.result}>
        <View style={styles.resultDiscs}>
          {types.length === 2 && <View style={styles.resultThread} />}
          {types.map((type) => (
            <View key={type}>
              {correct && <Ripple color={typeColor(type)} size={size} />}
              <TypeDisc type={type} size={size} />
            </View>
          ))}
        </View>
        <View ref={verdict} accessible accessibilityRole="header" style={styles.verdict}>
          <Text style={styles.resultTitle}>
            {t(correct ? 'dossiers.revealCorrect' : 'dossiers.revealWrong')}
          </Text>
          <Text style={styles.resultType}>{types.map((type) => getTypeName(type, locale)).join(' · ')}</Text>
          {xpEarned > 0 && <Text style={styles.resultXp}>+{xpEarned} XP</Text>}
        </View>
      </View>

      <Part title={t('dossiers.lessonLabel')} text={c.format === 'faux_amis' ? c.keyDiff : c.explanation} />
      {!!funFact && <Part title={t('dossiers.funFactLabel')} text={funFact} />}

      {/* Suspect file unlocked */}
      {fiche && correct && (
        <Pressable
          onPress={() => onViewFiche(fiche.id)}
          accessibilityRole="button"
          accessibilityLabel={`${t('dossiers.ficheUnlockLabel')}. ${fiche.name}`}
          style={({ pressed }) => [styles.found, pressed && styles.pressed]}
        >
          <Suspect name={fiche.name} type={fiche.type} size={52} />
          <View style={styles.fill}>
            <Text style={styles.foundLabel}>{t('dossiers.ficheUnlockLabel')}</Text>
            <Text style={styles.foundName}>{fiche.name}</Text>
          </View>
          <Text style={styles.foundArrow}>→</Text>
        </Pressable>
      )}

      <Pill style={styles.next} label={t('dossiers.nextCase')} onPress={onNext} />
      <Pressable onPress={onQuit} accessibilityRole="button" style={({ pressed }) => [styles.quit, pressed && styles.pressed]}>
        <Text style={styles.quitText}>{t('dossiers.quitTraining')}</Text>
      </Pressable>
    </TabScrollView>
  );
}

// ─────────────────────────────────────────────
//  The casebook: nine types, five suspects each
// ─────────────────────────────────────────────

/** A suspect: initials on the colour of the type; still unknown, a circle. */
function Suspect({ name, type, size }: { name?: string; type: number; size: number }) {
  const round = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.suspect, round, name ? { backgroundColor: typeColor(type), borderWidth: 0 } : null]}
    >
      <Text style={[styles.suspectText, { fontSize: size * 0.36 }, !name && styles.suspectUnknown]} allowFontScaling={false}>
        {name ? initials(name) : '?'}
      </Text>
    </View>
  );
}

function CollectionScreen({ unlockedFiches, onFiche, onBack }: {
  unlockedFiches: string[]; onFiche: (id: string) => void; onBack: () => void;
}) {
  const { t, locale } = useT();
  const found = unlockedFiches.length;
  const remaining = FICHES.length - found;

  return (
    <TabScrollView style={styles.fill} contentContainerStyle={styles.page}>
      <ScreenTop title={t('dossiers.pokedexHeaderTitle')} onBack={onBack} right={`${found}/${FICHES.length}`} />

      <View style={styles.progress}>
        <View style={[styles.progressDone, { width: `${(found / FICHES.length) * 100}%` }]} />
      </View>
      <Text style={styles.progressText}>
        {remaining <= 0
          ? t('dossiers.pokedexComplete')
          : t(remaining > 1 ? 'dossiers.pokedexRemainingPlural' : 'dossiers.pokedexRemaining', { n: remaining })}
      </Text>

      {ALL_TYPES.map((type) => {
        const suspects = FICHES.filter((f) => f.type === type);
        return (
          <View key={type} style={styles.family}>
            <View style={styles.familyHead}>
              <TypeDisc type={type} size={40} />
              <Text style={styles.familyName} accessibilityRole="header">{getTypeName(type, locale)}</Text>
              <Text style={styles.familyCount}>
                {suspects.filter((f) => unlockedFiches.includes(f.id)).length}/{suspects.length}
              </Text>
            </View>
            <View style={styles.suspects}>
              {suspects.map(({ id }) => {
                const name = unlockedFiches.includes(id) ? getFicheLocalized(id, locale)?.name : undefined;
                return (
                  <Pressable
                    key={id}
                    onPress={() => onFiche(id)}
                    disabled={!name}
                    accessibilityRole="button"
                    accessibilityLabel={name ?? t('dossiers.suspectUnknown')}
                    style={({ pressed }) => [styles.suspectCell, pressed && styles.pressed]}
                  >
                    <Suspect name={name} type={type} size={54} />
                    {!!name && <Text style={styles.suspectName} numberOfLines={3} maxFontSizeMultiplier={1.2}>{name}</Text>}
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
    </TabScrollView>
  );
}

// ─────────────────────────────────────────────
//  One suspect
// ─────────────────────────────────────────────

function FicheScreen({ ficheId, onBack }: { ficheId: string; onBack: () => void }) {
  const { t, locale } = useT();
  const fiche = getFicheLocalized(ficheId, locale);
  if (!fiche) return null;
  const funFact = getFunFactLocalized(fiche.id, locale);

  return (
    <TabScrollView style={styles.fill} contentContainerStyle={styles.page}>
      <ScreenTop title={t('dossiers.ficheTitle')} onBack={onBack} />

      {/* The suspect and the type, on one thread */}
      <View style={styles.result}>
        <View style={styles.resultDiscs}>
          <View style={styles.resultThread} />
          <Suspect name={fiche.name} type={fiche.type} size={104} />
          <TypeDisc type={fiche.type} size={104} />
        </View>
        <Text style={styles.resultTitle} accessibilityRole="header">{fiche.name}</Text>
        <Text style={styles.resultType}>{getTypeName(fiche.type, locale)}</Text>
      </View>

      <Text style={[styles.quote, styles.ficheQuote]}>{quoted(fiche.quote, locale)}</Text>
      <Text style={styles.source}>{fiche.quoteSource}</Text>

      <Part title={t('dossiers.ficheCoreFear')} text={fiche.coreFear} />
      <Part title={t('dossiers.ficheCoreDesire')} text={fiche.coreDesire} />
      <Part title={t('dossiers.ficheWhy')} text={fiche.whyThisType} />
      {!!funFact && <Part title={t('dossiers.funFactLabel')} text={funFact} />}

      {/* Public figures: a reading of their public image, not a verdict */}
      <Text style={[styles.disclaimer, styles.ficheDisclaimer]}>{t('dossiers.disclaimer')}</Text>
    </TabScrollView>
  );
}

// ─────────────────────────────────────────────
//  HUB — Entraînement + Mon journal + Carnet
//  (La Mission du jour, avec combo et série, a été retirée : il reste un
//   mode libre, la question du jour et la collection.)
// ─────────────────────────────────────────────

function HubScreen({
  progress, onStartEntrainement, onCollection,
}: {
  progress: any;
  onStartEntrainement: () => void;
  onCollection: () => void;
}) {
  const { t } = useT();
  return (
    <TabScrollView
      style={styles.hubScroll}
      contentContainerStyle={styles.hubContent}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets
    >
      {/* Hero */}
      <View style={styles.hubHero}>
        <Text style={styles.hubHeroTitle}>{t('dossiers.hubTitle')}</Text>
        <Text style={styles.hubHeroSub}>{t('dossiers.hubSubtitle')}</Text>
      </View>

      <SherlockBar xp={progress.totalXP} />

      {/* Two discs on one thread: play, and what was found */}
      <View style={styles.pair}>
        <View style={styles.pairThread} />
        {([
          { key: 'training', color: colors.accent, title: t('dossiers.trainingTitle'), desc: t('dossiers.trainingShort'), go: onStartEntrainement },
          {
            key: 'casebook', color: typeColor(5), title: t('dossiers.pokedexTitle'), go: onCollection,
            desc: t('dossiers.pokedexDesc', { unlocked: progress.unlockedFiches.length, total: FICHES.length }),
          },
        ] as const).map((d) => (
          <Pressable
            key={d.key}
            onPress={d.go}
            accessibilityRole="button"
            accessibilityLabel={`${d.title}. ${d.desc}`}
            style={({ pressed }) => [styles.way, pressed && styles.wayPressed]}
          >
            <FigureDisc drawing={DETECTIVES[d.key]} color={d.color} size={120} />
            <Text style={styles.wayTitle} maxFontSizeMultiplier={1.5}>{d.title}</Text>
            <Text style={styles.wayDesc} maxFontSizeMultiplier={1.5}>{d.desc}</Text>
          </Pressable>
        ))}
      </View>

      {/* Mon journal: the question of the day */}
      <JournalCard />

      {/* Public figures: a reading of their public image, not a verdict */}
      <Text style={styles.disclaimer}>{t('dossiers.disclaimer')}</Text>
    </TabScrollView>
  );
}

// ─────────────────────────────────────────────
//  A case being played
// ─────────────────────────────────────────────

function PlayingScreen({ playState, onRevealNext, onSubmit, onFauxAmis, onConfirm, onBack }: {
  playState: PlayState;
  onRevealNext: () => void;
  onSubmit: (v: number) => void;
  onFauxAmis: (side: 'a' | 'b', t: number) => void;
  onConfirm: () => void;
  onBack: () => void;
}) {
  const { t } = useT();
  const c = playState.currentCase;
  const page = useRef<React.ComponentRef<typeof ScrollView>>(null);

  return (
    // A new case starts from the top of the page. Once answered, the page
    // moves to what appeared below: the key and the button to the result.
    <TabScrollView
      key={c.id}
      ref={page}
      onContentSizeChange={() => { if (playState.answered) page.current?.scrollToEnd({ animated: true }); }}
      style={styles.fill}
      contentContainerStyle={styles.page}
    >
      <ScreenTop title={t('dossiers.headerTraining')} onBack={onBack} />
      {c.format === 'enquete' && <EnqueteScreen cas={c} playState={playState} onRevealNext={onRevealNext} onSubmit={onSubmit} />}
      {c.format === 'citation' && <CitationScreen cas={c} playState={playState} onSubmit={onSubmit} />}
      {c.format === 'faux_amis' && <FauxAmisScreen cas={c} playState={playState} onSubmit={onFauxAmis} />}
      {c.format === 'detail' && <DetailScreen cas={c} playState={playState} onSubmit={onSubmit} />}
      {playState.answered && <Pill style={styles.next} label={t('dossiers.seeResult')} onPress={onConfirm} />}
    </TabScrollView>
  );
}

// ─────────────────────────────────────────────
//  A new rank
// ─────────────────────────────────────────────

function RankUpModal({ rank, onClose }: { rank: RankInfo['current'] | null; onClose: () => void }) {
  const { t, locale } = useT();
  useEffect(() => { if (rank) hapticSuccess(); }, [rank]);
  if (!rank) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.rankUpBackdrop}>
        <View style={styles.rankUpCard} accessibilityViewIsModal>
          <View>
            <Ripple color={colors.accent} size={120} />
            <FigureDisc drawing={DETECTIVES.training} color={colors.accent} size={120} />
          </View>
          <Text style={styles.rankUpLabel}>{t('dossiers.rankUpTitle')}</Text>
          <Text style={styles.rankUpName}>{getRankTitle(rank.title, rank.id, locale)}</Text>
          <Pill style={styles.next} label={t('dossiers.rankUpCta')} onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

// ─────────────────────────────────────────────
//  EXPORT PRINCIPAL
// ─────────────────────────────────────────────

// Opens at its level (constants/levels.ts); before that, what opens it.
export default withLevelGate('game', CelebritiesScreen);

function CelebritiesScreen() {
  const { t } = useT();
  useEffect(() => { trackScreen('celebrities').catch(() => {}); }, []);
  const {
    screen, progress, playState, selectedFicheId, loading,
    openCollection, openFiche, goBack,
    startEntrainement, openCase, goHub,
    revealNextIndice, submitAnswer, submitFauxAmis, confirmAndReveal, nextCase, quitSession,
    rankUp, clearRankUp,
  } = useDossier();

  // Link from a profile ("L'indice qui fait la différence"): the param
  // `case` (an opaque case id) opens that case in training. It is cleared
  // once handled, so the case does not reopen on the next visit to the tab
  // and the same link works again later.
  const { case: caseParam, journal } = useLocalSearchParams<{ case?: string; journal?: string }>();
  useEffect(() => {
    if (!caseParam) return;
    openCase(String(caseParam));
    router.setParams({ case: undefined });
  }, [caseParam, openCase]);
  // From the question of the day on Home: the card is on the first screen.
  useEffect(() => {
    if (!journal) return;
    goHub();
    router.setParams({ journal: undefined } as never);
  }, [journal, goHub]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>{t('dossiers.loading')}</Text>
      </View>
    );
  }

  if (screen === 'hub') {
    return (
      <View style={styles.container}>
        <HubScreen
          progress={progress}
          onStartEntrainement={startEntrainement}
          onCollection={openCollection}
        />
      </View>
    );
  }

  if (screen === 'playing' && playState) {
    return (
      <View style={styles.container}>
        <PlayingScreen
          playState={playState}
          onRevealNext={revealNextIndice}
          onSubmit={submitAnswer}
          onFauxAmis={submitFauxAmis}
          onConfirm={confirmAndReveal}
          onBack={goBack}
        />
      </View>
    );
  }

  if (screen === 'reveal' && playState) {
    return (
      <View style={styles.container}>
        <RevealScreen
          playState={playState}
          onNext={nextCase}
          onViewFiche={openFiche}
          onBack={goBack}
          onQuit={quitSession}
        />
        <RankUpModal rank={rankUp} onClose={clearRankUp} />
      </View>
    );
  }

  if (screen === 'collection') {
    return (
      <View style={styles.container}>
        <CollectionScreen
          unlockedFiches={progress.unlockedFiches}
          onFiche={openFiche}
          onBack={goBack}
        />
      </View>
    );
  }

  if (screen === 'fiche' && selectedFicheId) {
    return (
      <View style={styles.container}>
        <FicheScreen ficheId={selectedFicheId} onBack={goBack} />
      </View>
    );
  }

  return <View style={styles.container} />;
}

// ─────────────────────────────────────────────
//  STYLES
// ─────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  loadingContainer: { flex: 1, backgroundColor: colors.bg, justifyContent: 'center', alignItems: 'center' },
  loadingText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textSoft },
  fill: { flex: 1 },
  pressed: { opacity: 0.7 },
  faded: { opacity: 0.28 },
  missed: { opacity: 0.65 },

  // ── Every screen of the game ──
  page: { paddingTop: spacing.xxl + spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  top: { flexDirection: 'row', alignItems: 'center', marginHorizontal: -spacing.sm, marginBottom: spacing.md },
  back: { width: 48, height: 44, justifyContent: 'center', paddingLeft: spacing.sm },
  backText: { fontFamily: fonts.sans, fontSize: 30, lineHeight: 34, color: colors.text },
  topTitle: { flex: 1, textAlign: 'center', fontFamily: fonts.serif, fontSize: 18, lineHeight: 25, color: colors.text },
  topRight: { minWidth: 48, textAlign: 'right', paddingRight: spacing.sm, fontFamily: fonts.sans, fontSize: 13, color: colors.textSoft },

  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.textSoft },
  quote: { fontFamily: fonts.serifItalic, fontSize: 22, lineHeight: 32, color: colors.text },
  ficheQuote: { marginTop: spacing.md },
  next: { marginTop: spacing.xl },
  source: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSoft, marginTop: spacing.sm },


  // ── A case ──
  caseHead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: spacing.sm, marginBottom: spacing.md },
  caseFormat: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.accentText },
  caseXp: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSoft },
  prompt: { fontFamily: fonts.serif, fontSize: 21, lineHeight: 29, color: colors.text, textAlign: 'center', marginTop: spacing.xl },
  scene: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 29, color: colors.text },

  clues: { marginTop: spacing.xs },
  clue: { flexDirection: 'row', gap: spacing.md, paddingBottom: spacing.md },
  clueRail: { width: 16, alignItems: 'center', paddingTop: 7 },
  clueLine: { position: 'absolute', top: 12, bottom: -24, width: 1, backgroundColor: colors.subtle25 },
  clueStop: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  clueStopNow: { width: 16, height: 16, borderRadius: 8, marginTop: -2 },
  clueText: { flex: 1, fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.textSoft },
  clueTextNow: { color: colors.text, fontSize: 16, lineHeight: 25 },
  more: {
    alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.lg,
    borderRadius: 22, borderWidth: 1, borderColor: colors.subtle25,
  },
  moreText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.text, textAlign: 'center' },

  choices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', rowGap: spacing.md, marginTop: spacing.lg, marginHorizontal: -spacing.sm },
  choice: { width: '33.33%', alignItems: 'center', paddingHorizontal: 2 },
  choiceHalf: { width: '42%' },
  choiceName: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSoft, textAlign: 'center', marginTop: 6 },
  choiceNameLit: { color: colors.white, fontWeight: '700' },

  // ── The result, and a suspect's page ──
  result: { alignItems: 'center', marginTop: spacing.md, marginBottom: spacing.sm },
  resultDiscs: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl },
  resultThread: { position: 'absolute', left: 52, right: 52, height: 1, backgroundColor: colors.subtle25 },
  ripple: { position: 'absolute', borderWidth: 2 },
  verdict: { alignSelf: 'stretch' },
  resultTitle: { fontFamily: fonts.serifItalic, fontSize: 30, lineHeight: 40, color: colors.white, textAlign: 'center', marginTop: spacing.lg },
  resultType: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 25, color: colors.textSoft, textAlign: 'center' },
  resultXp: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 21, fontWeight: '700', color: colors.accentText, textAlign: 'center', marginTop: 6 },

  found: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    marginTop: spacing.lg, paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.subtle12,
  },
  foundLabel: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSoft },
  foundName: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 26, color: colors.text },
  foundArrow: { fontFamily: fonts.sans, fontSize: 20, color: colors.accentText },
  quit: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.md, marginTop: spacing.sm },
  quitText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textSoft },

  // ── The casebook ──
  progress: { height: 1, backgroundColor: colors.subtle25, marginTop: spacing.sm },
  progressDone: { height: 3, marginTop: -1, borderRadius: 1.5, backgroundColor: colors.accent },
  progressText: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSoft, textAlign: 'center', marginTop: spacing.sm },
  family: { marginTop: spacing.xl },
  familyHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  familyName: { flex: 1, fontFamily: fonts.serif, fontSize: 19, lineHeight: 26, color: colors.text },
  familyCount: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSoft },
  suspects: { flexDirection: 'row', marginHorizontal: -6 },
  suspectCell: { flex: 1, alignItems: 'center', paddingHorizontal: 2 },
  suspect: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.subtle25 },
  suspectText: { fontFamily: fonts.serif, color: colors.white },
  suspectUnknown: { color: colors.textMuted },
  suspectName: { fontFamily: fonts.sans, fontSize: 11, lineHeight: 15, color: colors.textSoft, textAlign: 'center', marginTop: 5 },
  ficheDisclaimer: { marginTop: spacing.xl, paddingHorizontal: 0 },

  // ── New rank ──
  rankUpBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  rankUpCard: {
    width: '100%', maxWidth: 340, alignItems: 'center', backgroundColor: colors.bg,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.subtle25,
    paddingTop: spacing.xl, paddingBottom: spacing.lg, paddingHorizontal: spacing.lg,
  },
  rankUpLabel: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSoft, textAlign: 'center', marginTop: spacing.lg },
  rankUpName: { fontFamily: fonts.serifItalic, fontSize: 30, lineHeight: 40, color: colors.white, textAlign: 'center' },

  // ── Hub ──
  hubScroll: { flex: 1 },
  hubContent: { paddingTop: spacing.xxl + spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.xxl + spacing.xl, gap: spacing.md },
  hubHero: { paddingHorizontal: spacing.sm, marginBottom: spacing.sm },
  hubHeroTitle: { fontFamily: fonts.serif, fontSize: 28, color: colors.text, marginBottom: 4 },
  hubHeroSub: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.textSoft },

  rankThread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 20, marginHorizontal: spacing.sm },
  rankLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: colors.subtle25 },
  rankLineDone: { right: undefined, height: 2, backgroundColor: colors.accent },
  rankStop: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, borderColor: colors.textMuted, backgroundColor: colors.bg },
  rankStopDone: { borderColor: colors.accent, backgroundColor: colors.accent },
  rankStopNow: { width: 18, height: 18, borderRadius: 9 },
  rankTexts: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: spacing.sm, marginTop: 6, paddingHorizontal: spacing.sm },
  rankName: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 25, color: colors.text },
  rankNext: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSoft },
  disclaimer: {
    fontFamily: fonts.sans, fontSize: 11.5, lineHeight: 17,
    color: colors.textMuted, marginTop: spacing.sm, paddingHorizontal: spacing.xs,
  },

  pair: { flexDirection: 'row', marginTop: spacing.md },
  pairThread: { position: 'absolute', top: 60, left: '25%', right: '25%', height: 1, backgroundColor: colors.subtle25 },
  way: { flex: 1, alignItems: 'center', paddingHorizontal: spacing.sm },
  wayPressed: { opacity: 0.8, transform: [{ scale: 0.97 }] },
  wayTitle: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 26, color: colors.text, textAlign: 'center', marginTop: 12 },
  wayDesc: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSoft, textAlign: 'center', marginTop: 2 },
});
