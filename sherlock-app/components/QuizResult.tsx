import React, { useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { colors, fonts, spacing, radius } from '../constants/theme';
import { TYPES, QuizMode, typeColor } from '../constants/data';
import { TYPES as TYPES_V3 } from '../constants/quiz_v3';
import type { EnneaType } from '../constants/quiz_v3';
import { WING_SURE_MIN, isTwoTracks, type InsightKind } from '../hooks/useAdaptiveQuiz';
import { getLookalikePair, lookalikeView } from '../constants/lookalikes';
import { TYPES_EN } from '../i18n/types_en';
import { useT, getTypeText } from '../i18n';
import GameCaseLink from './GameCaseLink';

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

/** Single source of truth for type colors (data.ts) — so the same type never
 *  shows two different colors on one screen (hero badge vs top-3 rows). */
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
  const top = TYPES[result.topType - 1];
  const wing = result.wingType ? TYPES[result.wingType - 1] : null;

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
        {twoTracks ? (
          <>
            <Text style={styles.heroSubject}>{subjectLabel}</Text>
            <Text style={styles.heroType}>{t('twoTracks.kicker')}</Text>
            <View style={styles.heroTracks}>
              {tracks.map((tr) => (
                <View key={tr.type} style={styles.heroTrack}>
                  <View style={[styles.heroBadge, { backgroundColor: typeColor(tr.type) }]}>
                    <Text style={styles.heroBadgeNum}>{tr.type}</Text>
                  </View>
                  <Text style={styles.heroTrackType}>{t('result.type')} {tr.type}</Text>
                  <Text style={styles.heroTrackName}>{tr.name}</Text>
                </View>
              ))}
            </View>
          </>
        ) : (
          <>
            <View style={[styles.heroBadge, { backgroundColor: top.color }]}>
              <Text style={styles.heroBadgeNum}>{result.topType}</Text>
            </View>
            <Text style={styles.heroSubject}>{subjectLabel}</Text>
            <Text style={styles.heroType}>
              {t('result.typeProb', { n: result.topType })}
            </Text>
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
        <View style={styles.howCard}>
          <Text style={styles.keysLabel}>{t('twoTracks.howTitle')}</Text>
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
              <View key={i} style={styles.howTipRow}>
                <View style={styles.keyNumBox}>
                  <Text style={styles.keyNum}>{i + 1}</Text>
                </View>
                <Text style={styles.howTipText}>{tip}</Text>
              </View>
            ))
          )}
        </View>
      )}

      {/* ── Your own lens: your type among the first two ── */}
      {raterType != null && !result.combined && (raterType === result.topType || raterType === result.secondType) && (
        <View style={styles.biasCard}>
          <Text style={styles.biasLabel}>{t('result.biasLabel')}</Text>
          <Text style={styles.biasText}>
            {raterType === result.topType
              ? t(forProche ? 'result.biasSameProche' : 'result.biasSameChild', { t: raterType, second: result.secondType })
              : t(forProche ? 'result.biasSecondProche' : 'result.biasSecondChild', { t: raterType })}
          </Text>
        </View>
      )}

      {/* ── "Our reading" ── */}
      {showInsight && (
        <View style={styles.insightCard}>
          <Text style={styles.insightLabel}>{t('result.insightLabel')}</Text>
          <Text style={styles.insightText}>{insightText}</Text>
        </View>
      )}

      {/* ── Top 3 types with bars ── */}
      <View style={styles.topThreeCard}>
        <Text style={styles.sectionTitle}>{t('result.topThree')}</Text>

        <TypeRow
          rank={1}
          type={result.topType}
          name={topName}
          percent={result.topPercent}
          color={typeColor(result.topType)}
          wingTag={t('result.wingTagShort')}
        />
        <TypeRow
          rank={2}
          type={result.secondType}
          name={secondName}
          percent={result.secondPercent}
          color={typeColor(result.secondType)}
          isWing={result.wingType === result.secondType}
          wingTag={t('result.wingTagShort')}
        />
        <TypeRow
          rank={3}
          type={result.thirdType}
          name={thirdName}
          percent={result.thirdPercent}
          color={typeColor(result.thirdType)}
          isWing={result.wingType === result.thirdType}
          wingTag={t('result.wingTagShort')}
        />
      </View>

      {/* ── Wing card (always, on new results) ── */}
      {wing && (
        <View style={styles.wingCard}>
          <Text style={styles.wingLabel}>🪶 {wingSure ? t('result.wingDetected') : t('result.wingLikely')}</Text>
          <Text style={styles.wingTitle}>
            {result.topType}w{result.wingType}
          </Text>
          <Text style={styles.wingDesc}>
            {t(wingSure ? 'result.wingDescription' : 'result.wingDescriptionSoft', { top: topName.toLowerCase(), wing: wingName.toLowerCase() })}
          </Text>
        </View>
      )}

      {/* ── How to support them (3 keys preview, child mode) ── */}
      {/* Not on a hesitant result: the keys would be the top type's only,
          while the page sends the parent to both profiles. */}
      {mode === 'enfant' && !twoTracks && accompanyKeys.length > 0 && (
        <View style={styles.keysCard}>
          <Text style={styles.keysLabel}>{t('result.keysLabel')}</Text>
          {accompanyKeys.map((k, i) => (
            <View key={i} style={styles.keyRow}>
              <View style={styles.keyNumBox}>
                <Text style={styles.keyNum}>{i + 1}</Text>
              </View>
              <Text style={styles.keyTitle}>{k.title}</Text>
            </View>
          ))}
          <Text style={styles.keysMore}>{t('result.keysMore')}</Text>
        </View>
      )}

      {children}

      {/* ── Actions ── */}
      <View style={styles.actions}>
        {twoTracks ? (
          // One profile per lead (the first one keeps its wing).
          tracks.map((tr, i) => (
            <Pressable
              key={tr.type}
              onPress={() => onViewProfile(i === 0 ? undefined : tr.type)}
              accessibilityRole="button"
              accessibilityLabel={t('twoTracks.seeProfileN', { n: tr.type }).replace(/\s*→\s*$/, '')}
              style={({ pressed }) => [styles.btnPrimary, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.btnPrimaryText}>{t('twoTracks.seeProfileN', { n: tr.type })}</Text>
            </Pressable>
          ))
        ) : (
          <Pressable
            onPress={() => onViewProfile()}
            accessibilityRole="button"
            accessibilityLabel={t('result.actionsViewProfile').replace(/\s*→\s*$/, '')}
            style={({ pressed }) => [styles.btnPrimary, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.btnPrimaryText}>{t('result.actionsViewProfile')}</Text>
          </Pressable>
        )}

        {Platform.OS !== 'web' && (
          <Pressable
            onPress={onShare}
            style={({ pressed }) => [styles.btnSecondary, pressed && styles.btnSecondaryPressed]}
          >
            <Text style={styles.btnSecondaryText}>{t('result.shareCta')}</Text>
          </Pressable>
        )}

        {canSave && (
          <>
            <Text style={styles.saveHint}>{forProche ? t('result.saveHintProche') : t('result.saveHint')}</Text>
            <Pressable
              onPress={onSaveProfile}
              style={({ pressed }) => [styles.btnPrimary, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.btnPrimaryText}>{forProche ? t('result.actionsSaveProche') : t('result.actionsSave')}</Text>
            </Pressable>
            <Pressable
              onPress={onNewChild}
              style={({ pressed }) => [styles.btnSecondary, pressed && styles.btnSecondaryPressed]}
            >
              <Text style={styles.btnSecondaryText}>{forProche ? t('result.actionsNewProche') : t('result.actionsNew')}</Text>
            </Pressable>
          </>
        )}

        <Pressable onPress={onReset} style={styles.btnGhost}>
          <Text style={styles.btnGhostText}>{t('result.actionsReset')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ── TypeRow ──
function TypeRow({
  rank, type, name, percent, color, isWing, wingTag,
}: {
  rank: number; type: number; name: string; percent: number; color: string; isWing?: boolean; wingTag: string;
}) {
  return (
    <View style={styles.typeRow}>
      <Text style={styles.typeRowRank}>#{rank}</Text>
      <View style={[styles.typeRowBadge, { backgroundColor: color }]}>
        <Text style={styles.typeRowBadgeNum}>{type}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={styles.typeRowTopLine}>
          <Text style={styles.typeRowName}>{name}</Text>
          {isWing && <Text style={styles.wingTag}>🪶 {wingTag}</Text>}
        </View>
        <View style={styles.typeRowBarTrack}>
          <View
            style={[
              styles.typeRowBarFill,
              { width: `${percent}%`, backgroundColor: color },
            ]}
          />
        </View>
      </View>
      <Text style={styles.typeRowPercent}>{percent}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.md, gap: spacing.md, paddingBottom: spacing.lg },

  // Hero
  hero: {
    alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.xl,
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
  },
  heroBadge: {
    width: 64, height: 64, borderRadius: 32,
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm,
  },
  heroBadgeNum: {
    fontFamily: fonts.serif, fontSize: 30, fontWeight: '700' as any, color: colors.white,
  },
  heroSubject: {
    fontFamily: fonts.sans, fontSize: 11, fontWeight: '700',
    color: colors.accentText, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4,
  },
  heroType: { fontFamily: fonts.serif, fontSize: 22, color: colors.text, textAlign: 'center' },
  heroTypeName: {
    fontFamily: fonts.serifItalic, fontSize: 16, color: colors.textSoft, marginTop: 2,
  },
  // Two-tracks hero: one column per lead (badge, "Type N", name)
  heroTracks: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start',
    gap: spacing.md, marginTop: spacing.md, alignSelf: 'stretch',
  },
  heroTrack: { flex: 1, maxWidth: 160, alignItems: 'center' },
  heroTrackType: { fontFamily: fonts.serif, fontSize: 18, color: colors.text },
  heroTrackName: {
    fontFamily: fonts.serifItalic, fontSize: 14, lineHeight: 19, color: colors.textSoft,
    textAlign: 'center', marginTop: 2,
  },
  heroBrand: {
    fontFamily: fonts.serifItalic, fontSize: 12, color: colors.textMuted,
    marginTop: spacing.lg, letterSpacing: 1,
  },
  tracksBody: {
    fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.textSoft,
    textAlign: 'center', paddingHorizontal: spacing.sm,
  },
  childCaveat: {
    fontFamily: fonts.sans, fontSize: 12, lineHeight: 18,
    color: colors.textMuted, fontStyle: 'italic', textAlign: 'center',
    paddingHorizontal: spacing.sm,
  },

  // Insight
  biasCard: {
    marginHorizontal: spacing.md, marginBottom: spacing.md,
    padding: spacing.md, borderRadius: radius.md,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.accentMedium,
  },
  biasLabel: {
    fontFamily: fonts.sans, fontSize: 11, fontWeight: '700', letterSpacing: 1,
    textTransform: 'uppercase', color: colors.accentText, marginBottom: 4,
  },
  biasText: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: colors.textSoft },
  insightCard: {
    backgroundColor: '#d4a03c1a',
    borderWidth: 1, borderColor: '#d4a03c66',
    borderRadius: radius.md, padding: spacing.md,
  },
  insightLabel: {
    fontFamily: fonts.sans, fontSize: 12, fontWeight: '700',
    color: '#d4a03c', marginBottom: spacing.xs, letterSpacing: 0.5,
  },
  insightText: {
    fontFamily: fonts.sans, fontSize: 14, lineHeight: 22,
    color: colors.textSoft,
  },

  // Top 3
  topThreeCard: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border, gap: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.serif, fontSize: 16, color: colors.text, marginBottom: spacing.xs,
  },
  typeRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
  },
  typeRowRank: {
    fontFamily: fonts.sans, fontSize: 11, fontWeight: '700',
    color: colors.textMuted, width: 24,
  },
  typeRowBadge: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  typeRowBadgeNum: {
    fontFamily: fonts.sans, fontSize: 14, fontWeight: '700', color: colors.white,
  },
  typeRowTopLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  typeRowName: { fontFamily: fonts.sans, fontSize: 13, color: colors.text },
  wingTag: {
    fontFamily: fonts.sans, fontSize: 10, fontWeight: '600',
    color: colors.accentText,
    backgroundColor: colors.accentFill,
    paddingHorizontal: 6, paddingVertical: 1, borderRadius: 8,
  },
  typeRowBarTrack: {
    height: 4, backgroundColor: colors.border, borderRadius: 2, overflow: 'hidden',
  },
  typeRowBarFill: { height: 4, borderRadius: 2 },
  typeRowPercent: {
    fontFamily: fonts.sans, fontSize: 13, fontWeight: '700',
    color: colors.text, width: 40, textAlign: 'right',
  },

  // Wing card
  wingCard: {
    backgroundColor: colors.accentFill,
    borderRadius: radius.md, padding: spacing.md,
    borderWidth: 1, borderColor: colors.accent,
  },
  wingLabel: {
    fontFamily: fonts.sans, fontSize: 12, fontWeight: '700',
    color: colors.accentText, letterSpacing: 0.5, marginBottom: spacing.xs,
  },
  wingTitle: {
    fontFamily: fonts.serif, fontSize: 24, color: colors.text, marginBottom: spacing.xs,
  },
  wingDesc: {
    fontFamily: fonts.sans, fontSize: 13, lineHeight: 20, color: colors.textSoft,
  },

  // How-to-support keys
  keysCard: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border, gap: spacing.sm,
  },
  keysLabel: {
    fontFamily: fonts.sans, fontSize: 12, fontWeight: '700',
    color: colors.accentText, letterSpacing: 0.5, marginBottom: spacing.xs,
  },
  keyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  keyNumBox: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: colors.accentFill, borderWidth: 1, borderColor: colors.accent,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  keyNum: { fontFamily: fonts.sans, fontSize: 12, fontWeight: '700', color: colors.accentText },
  keyTitle: { flex: 1, fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.text },
  keysMore: {
    fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted,
    fontStyle: 'italic', marginTop: spacing.xs,
  },

  // How to tell the two leads apart
  howCard: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    padding: spacing.md, borderWidth: 1, borderColor: colors.border, gap: spacing.sm,
  },
  howIntro: { fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted },
  howSituation: { fontFamily: fonts.serifItalic, fontSize: 15, lineHeight: 22, color: colors.text },
  howLine: { borderLeftWidth: 3, paddingLeft: spacing.sm, paddingVertical: 2 },
  howLineText: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: colors.textSoft },
  howLineType: { fontWeight: '700', color: colors.text },
  howTipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  howTipText: { flex: 1, fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: colors.textSoft },

  // Actions
  actions: { gap: spacing.sm, marginTop: spacing.sm },
  saveHint: {
    fontFamily: fonts.sans, fontSize: 12, lineHeight: 17,
    color: colors.textMuted, textAlign: 'center', marginTop: spacing.xs,
  },
  btnPrimary: {
    backgroundColor: colors.accent, paddingVertical: 14, borderRadius: radius.md,
    alignItems: 'center',
  },
  btnPrimaryText: { fontFamily: fonts.sans, fontSize: 15, fontWeight: '700', color: colors.white },
  btnSecondary: {
    paddingVertical: 12, borderRadius: radius.md,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center',
  },
  btnSecondaryPressed: { opacity: 0.7, borderColor: colors.accent },
  btnSecondaryText: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSoft, fontWeight: '600' },
  btnGhost: { padding: spacing.sm, alignItems: 'center' },
  btnGhostText: {
    fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted,
    textDecorationLine: 'underline',
  },
});
