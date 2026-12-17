import React, { useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { colors, fonts, spacing } from '../constants/theme';
import { TYPES, QuizMode, typeColor } from '../constants/data';
import { TYPES as TYPES_V3 } from '../constants/quiz_v3';
import type { EnneaType } from '../constants/quiz_v3';
import { WING_SURE_MIN, isTwoTracks, type InsightKind } from '../hooks/useAdaptiveQuiz';
import { getLookalikePair, lookalikeView } from '../constants/lookalikes';
import { TYPES_EN } from '../i18n/types_en';
import { useT, getTypeText } from '../i18n';
import GameCaseLink from './GameCaseLink';
import { Part, Pill, TypeDisc } from './PageParts';

// Result shape consumed by this card. Relocated here from the legacy
// hooks/useQuiz.ts (removed); the live quiz builds this object in
// app/(tabs)/quiz.tsx from the adaptive engine's AdaptiveResult.
export interface QuizResultData {
  topType: number;
  topPercent: number;
  secondType: number;
  secondPercent: number;
  thirdType: number;
  thirdPercent: number;
  wingType: number | null;
  /** 0..100: how clearly the answers point to that wing (new results) */
  wingCertainty?: number;
  isAmbiguous: boolean;
  ambiguousPair: [number, number] | null;
  insightKind: InsightKind;
  /** true when the result combines two parents' views */
  combined?: boolean;
}

interface QuizResultProps {
  result: QuizResultData;
  mode: QuizMode;
  /** Opens a type's profile: the top type (with its wing) when called
   *  without a type, else that type (the second track, without a wing). */
  onViewProfile: (type?: number) => void;
  onSaveProfile: () => void;
  onNewChild: () => void;
  onReset: () => void;
  /** Result about a close adult (partner, parent…): titled and saved as theirs. */
  forProche?: boolean;
  /** Close adult only: 'self' when they answered, 'obs' when you described
   *  them (picks the last "how to tell them apart" tip). */
  procheMode?: 'self' | 'obs';
  /** The user's own type, when this result is THEIR view of someone else
   *  (a child, or a loved one they described): shown as a caution when it
   *  comes out first or second (one tends to see oneself in others). */
  raterType?: number | null;
  /** Shown just before the actions (the optional steps). */
  children?: React.ReactNode;
}

/** Locale-aware type name, falling back to data.ts FR name */
function localizedTypeName(typeNum: number, locale: 'fr' | 'en'): string {
  const v3 = TYPES_V3[typeNum as EnneaType];
  if (v3) return getTypeText(v3, 'name', locale);
  return TYPES[typeNum - 1]?.name ?? '';
}

export default function QuizResult({
  result, mode, onViewProfile, onSaveProfile, onNewChild, onReset, forProche = false, procheMode, raterType = null, children,
}: QuizResultProps) {
  const { t, locale } = useT();

  const topName = localizedTypeName(result.topType, locale);
  const secondName = localizedTypeName(result.secondType, locale);
  const thirdName = localizedTypeName(result.thirdType, locale);
  const wingName = result.wingType ? localizedTypeName(result.wingType, locale) : '';

  // Localized "Our reading" insight, built from the engine's insightKind so it
  // renders in the active language (was previously a hardcoded French string).
  const v3Top = TYPES_V3[result.topType as EnneaType];
  const topNick = v3Top ? getTypeText(v3Top, 'nick', locale) : topName;
  const insightBody = t(`result.insight_${result.insightKind}`, {
    a: result.topType, b: result.secondType, c: result.thirdType,
    top: result.topType, second: result.secondType, nick: topNick,
  });
  // The wing is always known on new results; "probable" when the answers
  // barely separate the two possible wings.
  const wingSure = (result.wingCertainty ?? 100) >= WING_SURE_MIN;
  const insightText = result.wingType && result.insightKind !== 'wingMarked'
    ? `${insightBody} ${t(wingSure ? 'result.insightWing' : 'result.insightWingSoft', { top: result.topType, wing: result.wingType })}`
    : insightBody;

  const subjectLabel =
    mode === 'enfant' ? t('result.subjectChild')
      : forProche ? t('result.subjectProche')
      : t('result.subjectAdult');
  // Children and close adults are saved to "Ma famille"; your own result is
  // saved automatically.
  const canSave = mode === 'enfant' || forProche;

  // Hesitant result (composite, or a second type close behind): two leads
  // to explore instead of one probable type, and a way to tell them apart.
  const twoTracks = isTwoTracks(result.insightKind);
  const tracks = [
    { type: result.topType, name: topName },
    { type: result.secondType, name: secondName },
  ];
  // Who the copy speaks about.
  const who: 'child' | 'self' | 'proche' = mode === 'enfant' ? 'child' : forProche ? 'proche' : 'self';
  // The pair's clue when there is one, else three generic tips.
  const pair = twoTracks ? getLookalikePair(result.topType, result.secondType) : undefined;
  const clue = pair ? lookalikeView(pair, locale, result.topType) : null;
  // The game's "faux amis" case that opposes the same two types, if any
  // (components/GameCaseLink greys it until the game opens).
  const caseId = clue?.caseId;
  const tip3 = who === 'child'
    ? (result.combined ? 'childCombined' : 'child')
    : who === 'proche'
      ? (procheMode === 'obs' ? 'procheObs' : 'proche')
      : 'self';
  const tips = [
    t(`twoTracks.howTip1.${who}`),
    t(`twoTracks.howTip2.${who}`),
    t(`twoTracks.howTip3.${tip3}`),
  ];
  // "Le Type N est en tête mais le Type M n'est pas loin" only repeats the
  // two tracks (and the wing sentence repeats the wing card): no "Our
  // reading" card then. The composite reading stays (it names a third type).
  const showInsight = result.insightKind !== 'closeSecond';

  // "How to support them" — preview of the 3 parenting keys for this type
  // (child mode only; the keys are framed as supporting a child of this type).
  const enType = TYPES_EN[result.topType];
  const accompanyKeys = ((locale === 'en' && enType?.keys?.length)
    ? enType.keys
    : (TYPES[result.topType - 1]?.keys ?? [])).slice(0, 3);

  // Share: capture the (branded) hero card to a PNG and open the native sheet.
  const shareRef = useRef<React.ComponentRef<typeof View>>(null);
  const onShare = async () => {
    try {
      const uri = await captureRef(shareRef, { format: 'png', quality: 1 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t('result.shareTitle') });
      }
    } catch {
      // capture/share unavailable (e.g. web) — ignore silently
    }
  };

  return (
    <View style={styles.container}>
      {/* ── Hero (also the shareable card: never a percentage) ── */}
      <View
        ref={shareRef}
        collapsable={false}
        style={styles.hero}
        accessible={twoTracks}
        accessibilityLabel={twoTracks
          ? `${subjectLabel}. ${t('twoTracks.a11y', {
            a: result.topType, nameA: topName, b: result.secondType, nameB: secondName,
          })}`
          : undefined}
      >
        {/* The type as its figure: one disc, or the two leads on one thread */}
        <View style={styles.heroDiscs}>
          {twoTracks && <View style={styles.heroThread} />}
          {twoTracks
            ? tracks.map((tr) => <TypeDisc key={tr.type} type={tr.type} size={104} />)
            : <TypeDisc type={result.topType} size={136} />}
        </View>
        <Text style={styles.heroSubject}>{subjectLabel}</Text>
        {twoTracks ? (
          <>
            <Text style={styles.heroType}>{t('twoTracks.kicker')}</Text>
            {tracks.map((tr) => (
              <Text key={tr.type} style={styles.heroTypeName}>{t('result.type')} {tr.type} · {tr.name}</Text>
            ))}
          </>
        ) : (
          <>
            <Text style={styles.heroType}>{t('result.typeProb', { n: result.topType })}</Text>
            <Text style={styles.heroTypeName}>{topName}</Text>
          </>
        )}
        <Text style={styles.heroBrand}>5herlock</Text>
      </View>

      {/* Two leads: look for the motive, not just the act. */}
      {twoTracks && (
        <Text style={styles.tracksBody}>{t(`twoTracks.body.${who}`)}</Text>
      )}

      {/* Responsible framing: a child's type is a hypothesis, not a label. */}
      {mode === 'enfant' && (
        <Text style={styles.childCaveat}>{t(twoTracks ? 'twoTracks.childCaveat' : 'result.childCaveat')}</Text>
      )}

      {/* ── How to tell the two leads apart ── */}
      {twoTracks && (
        <Part title={t('twoTracks.howTitle')}>
          {clue ? (
            <>
              <Text style={styles.howIntro}>{t('twoTracks.howIntroPair')}</Text>
              <Text style={styles.howSituation}>{clue.situation}</Text>
              {clue.lines.map((line) => (
                <View key={line.type} style={[styles.howLine, { borderLeftColor: typeColor(line.type) }]}>
                  <Text style={styles.howLineText}>
                    <Text style={styles.howLineType}>{t('profileExtras.lookalike.typeLabel', { n: line.type })}</Text>
                    {' '}{line.motive}
                  </Text>
                </View>
              ))}
              {caseId ? <GameCaseLink caseId={caseId} a={result.topType} b={result.secondType} /> : null}
            </>
          ) : (
            tips.map((tip, i) => (
              <View key={i} style={styles.keyRow}>
                <Text style={styles.keyNum}>{i + 1}</Text>
                <Text style={styles.keyTitle}>{tip}</Text>
              </View>
            ))
          )}
        </Part>
      )}

      {/* ── Your own lens: your type among the first two ── */}
      {raterType != null && !result.combined && (raterType === result.topType || raterType === result.secondType) && (
        <Part
          title={t('result.biasLabel')}
          text={raterType === result.topType
            ? t(forProche ? 'result.biasSameProche' : 'result.biasSameChild', { t: raterType, second: result.secondType })
            : t(forProche ? 'result.biasSecondProche' : 'result.biasSecondChild', { t: raterType })}
        />
      )}

      {/* ── "Our reading" ── */}
      {showInsight && <Part title={t('result.insightLabel')} text={insightText} />}

      {/* ── Top 3 types with bars ── */}
      <Part title={t('result.topThree')}>
        {[
          { type: result.topType, name: topName, percent: result.topPercent },
          { type: result.secondType, name: secondName, percent: result.secondPercent },
          { type: result.thirdType, name: thirdName, percent: result.thirdPercent },
        ].map((row, i) => (
          <TypeRow key={row.type} {...row} wingTag={i > 0 && row.type === result.wingType ? t('result.wingTagShort') : undefined} />
        ))}
      </Part>

      {/* ── Wing card (always, on new results) ── */}
      {result.wingType && (
        <Part
          title={`${t(wingSure ? 'result.wingDetected' : 'result.wingLikely')}${locale === 'fr' ? ' :' : ':'} ${result.topType}w${result.wingType}`}
          text={t(wingSure ? 'result.wingDescription' : 'result.wingDescriptionSoft', { top: topName.toLowerCase(), wing: wingName.toLowerCase() })}
        />
      )}

      {/* ── How to support them (3 keys preview, child mode) ── */}
      {/* Not on a hesitant result: the keys would be the top type's only,
          while the page sends the parent to both profiles. */}
      {mode === 'enfant' && !twoTracks && accompanyKeys.length > 0 && (
        <Part title={t('result.keysLabel')}>
          {accompanyKeys.map((k, i) => (
            <View key={i} style={styles.keyRow}>
              <Text style={styles.keyNum}>{i + 1}</Text>
              <Text style={styles.keyTitle}>{k.title}</Text>
            </View>
          ))}
          <Text style={styles.keysMore}>{t('result.keysMore')}</Text>
        </Part>
      )}

      {children}

      {/* ── Actions ── */}
      <View style={styles.actions}>
        {twoTracks
          // One profile per lead (the first one keeps its wing).
          ? tracks.map((tr, i) => (
            <Pill key={tr.type} label={t('twoTracks.seeProfileN', { n: tr.type })} onPress={() => onViewProfile(i === 0 ? undefined : tr.type)} />
          ))
          : <Pill label={t('result.actionsViewProfile')} onPress={() => onViewProfile()} />}

        {Platform.OS !== 'web' && <Pill line label={t('result.shareCta')} onPress={onShare} />}

        {canSave && (
          <>
            <Text style={styles.saveHint}>{t(forProche ? 'result.saveHintProche' : 'result.saveHint')}</Text>
            <Pill label={t(forProche ? 'result.actionsSaveProche' : 'result.actionsSave')} onPress={onSaveProfile} />
            <Pill line label={t(forProche ? 'result.actionsNewProche' : 'result.actionsNew')} onPress={onNewChild} />
          </>
        )}

        <Pressable onPress={onReset} accessibilityRole="button" style={({ pressed }) => [styles.btnGhost, pressed && { opacity: 0.6 }]}>
          <Text style={styles.btnGhostText}>{t('result.actionsReset')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ── TypeRow ──
function TypeRow({ type, name, percent, wingTag }: {
  type: number; name: string; percent: number;
  /** Set on the type that is also the wing. */
  wingTag?: string;
}) {
  const color = typeColor(type);
  return (
    <View style={styles.typeRow}>
      <View style={[styles.typeRowBadge, { backgroundColor: color }]}>
        <Text style={styles.typeRowBadgeNum}>{type}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={styles.typeRowTopLine}>
          <Text style={styles.typeRowName}>{name}</Text>
          {!!wingTag && <Text style={styles.wingTag}>{wingTag}</Text>}
          <Text style={styles.typeRowPercent}>{percent}%</Text>
        </View>
        <View style={styles.typeRowBarTrack}>
          <View style={[styles.typeRowBarFill, { width: `${percent}%`, backgroundColor: color }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.sm, paddingBottom: spacing.sm },

  // The picture shared is this block: it carries its own background.
  hero: { alignItems: 'center', paddingHorizontal: spacing.md, paddingTop: spacing.lg, paddingBottom: spacing.md, backgroundColor: colors.bg },
  heroDiscs: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl, marginBottom: spacing.lg },
  heroThread: { position: 'absolute', left: 52, right: 52, height: 1, backgroundColor: colors.subtle25 },
  heroSubject: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.accentText, marginBottom: 2 },
  heroType: { fontFamily: fonts.serifItalic, fontSize: 28, lineHeight: 38, color: colors.white, textAlign: 'center' },
  heroTypeName: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 26, color: colors.textSoft, textAlign: 'center' },
  heroBrand: { fontFamily: fonts.serifItalic, fontSize: 13, color: colors.textMuted, marginTop: spacing.md, letterSpacing: 1 },
  tracksBody: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.textSoft, textAlign: 'center', marginTop: spacing.sm },
  childCaveat: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSoft, textAlign: 'center', marginTop: spacing.sm },

  // Top 3
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  typeRowBadge: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  typeRowBadgeNum: { fontFamily: fonts.serif, fontSize: 19, color: colors.white },
  typeRowTopLine: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm, marginBottom: 6 },
  typeRowName: { flexShrink: 1, fontFamily: fonts.serif, fontSize: 17, lineHeight: 24, color: colors.text },
  wingTag: { fontFamily: fonts.sans, fontSize: 13, color: colors.accentText },
  typeRowBarTrack: { height: 1, backgroundColor: colors.subtle25 },
  typeRowBarFill: { height: 3, marginTop: -1, borderRadius: 1.5 },
  typeRowPercent: { marginLeft: 'auto', fontFamily: fonts.sans, fontSize: 14, color: colors.textSoft },

  // Keys, and how to tell the two leads apart
  keyRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  keyNum: { width: 18, fontFamily: fonts.serif, fontSize: 17, lineHeight: 23, color: colors.accentText },
  keyTitle: { flex: 1, fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.textSoft },
  keysMore: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textMuted, marginTop: 12 },
  howIntro: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSoft },
  howSituation: { fontFamily: fonts.serifItalic, fontSize: 18, lineHeight: 26, color: colors.text, marginTop: 4 },
  howLine: { borderLeftWidth: 3, paddingLeft: 12, marginTop: 12 },
  howLineText: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 23, color: colors.textSoft },
  howLineType: { fontWeight: '700', color: colors.text },

  // Actions
  actions: { gap: 12, marginTop: spacing.xl },
  saveHint: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSoft, textAlign: 'center', marginTop: spacing.sm },
  btnGhost: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  btnGhostText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textSoft, textDecorationLine: 'underline' },
});
