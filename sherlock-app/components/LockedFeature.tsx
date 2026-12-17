// ═══════════════════════════════════════════════════════════════
//  LOCKED FEATURE — what a greyed-out part of the app shows when it is
//  opened before its level (constants/levels.ts): what it is, the level
//  that opens it, and the test that gets there. Never a dead end: one
//  button leads to the choice of who to test.
//  Also the shared pieces of the greyed-out parts: the screen gate, the
//  level bars, and the "· Niveau N" suffix with its accessibility label.
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { colors, fonts, spacing, radius } from '../constants/theme';
import { useT } from '../i18n';
import { FEATURE_LEVEL, useLevelState, useUnlocked, type Feature, type LevelState } from '../constants/levels';
import { openNewTest } from '../constants/quizIntent';
import TabScrollView from './TabScrollView';

/** Title and description of each feature (the Home guide's wording). */
const COPY: Record<Feature, { title: string; desc?: string }> = {
  proche: { title: 'subject.procheTitle', desc: 'subject.procheDesc' },
  profiles: { title: 'tabs.profiles', desc: 'home.guideProfilesDesc' },
  duo: { title: 'tabs.duo', desc: 'home.guideDuoDesc' },
  familyMap: { title: 'home.guideMapTitle', desc: 'home.guideMapDesc' },
  game: { title: 'tabs.celebrities', desc: 'home.guideGameDesc' },
  journal: { title: 'journal.title' },
};

type T = ReturnType<typeof useT>['t'];

/** How to get from the current level to `need`. */
function howToOpen(t: T, need: number, { level, self }: LevelState): string {
  if (need <= 2) return t('locked.from1to2');
  if (level <= 1) return t('locked.from1to3');
  return t(self ? 'locked.from2to3Self' : 'locked.from2to3Other');
}

/** Three bars, filled up to the current level. Decorative (the level is
 *  said in the text next to it). */
export function LevelBars({ level }: { level: number }) {
  return (
    <View style={styles.levelBars} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {[1, 2, 3].map((n) => (
        <View key={n} style={[styles.levelBar, n <= level && styles.levelBarOn]} />
      ))}
    </View>
  );
}

/** "  ·  Niveau N" after the label of a greyed link. */
export function LockedSuffix({ feature }: { feature: Feature }) {
  const { t } = useT();
  return <Text style={styles.suffix}>{`  ·  ${t('locked.badge', { n: FEATURE_LEVEL[feature] })}`}</Text>;
}

/** Accessibility label of a greyed entry: "<label>, s'ouvre au niveau N". */
export function lockedA11y(t: T, label: string, feature: Feature): string {
  return t('locked.tabA11y', { tab: label, n: FEATURE_LEVEL[feature] });
}

/** A screen that opens at a level: before that, what opens it. */
export function withLevelGate<P extends object>(
  feature: Feature,
  Screen: React.ComponentType<P>,
  { showBack = false }: { showBack?: boolean } = {},
) {
  function LevelGated(props: P) {
    if (!useUnlocked(feature)) return <LockedFeature feature={feature} showBack={showBack} />;
    return <Screen {...props} />;
  }
  LevelGated.displayName = `withLevelGate(${Screen.displayName ?? Screen.name ?? 'Screen'})`;
  return LevelGated;
}

export default function LockedFeature({ feature, showBack = false }: { feature: Feature; showBack?: boolean }) {
  const { t } = useT();
  const levelState = useLevelState();
  const need = FEATURE_LEVEL[feature];
  const copy = COPY[feature];

  return (
    <View style={styles.container}>
      {showBack ? (
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            style={styles.backBtn}
            hitSlop={10}
          >
            <Text style={styles.backText}>‹</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.topSpacer} />
      )}
      <TabScrollView contentContainerStyle={styles.content}>
        <Text style={styles.featureTitle} accessibilityRole="header">{t(copy.title)}</Text>
        {copy.desc ? <Text style={styles.featureDesc}>{t(copy.desc)}</Text> : null}

        <View style={styles.card}>
          <View style={styles.levelRow}>
            <Text style={styles.kicker}>{t('locked.title', { n: need })}</Text>
            {/* Where you are now (as on the Home card) */}
            <LevelBars level={levelState.level} />
          </View>
          <Text style={styles.how}>{howToOpen(t, need, levelState)}</Text>
          <Pressable
            // From a stacked screen (map, journal), back to the existing tabs.
            onPress={() => openNewTest(showBack)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.ctaText}>{t('levels.cta')}  →</Text>
          </Pressable>
          <Text style={styles.free}>{t('levels.free')}</Text>
        </View>
      </TabScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  topBar: { paddingTop: 56, paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  topSpacer: { height: 56 },
  backBtn: { width: 44, height: 44, justifyContent: 'center' },
  backText: { fontSize: 32, color: colors.text, lineHeight: 36 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  featureTitle: { fontFamily: fonts.serif, fontSize: 26, lineHeight: 32, color: colors.text },
  featureDesc: {
    fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22, color: colors.textSoft, marginTop: spacing.sm,
  },
  card: {
    marginTop: spacing.xl, padding: spacing.lg,
    backgroundColor: colors.accentFill, borderWidth: 1, borderColor: colors.accent, borderRadius: radius.md,
  },
  levelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  kicker: {
    fontFamily: fonts.sans, fontSize: 11, fontWeight: '700',
    color: colors.accentText, letterSpacing: 1.2, textTransform: 'uppercase', flexShrink: 1,
  },
  levelBars: { flexDirection: 'row', gap: 4 },
  levelBar: { width: 18, height: 4, borderRadius: 2, backgroundColor: colors.border },
  levelBarOn: { backgroundColor: colors.accent },
  how: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22, color: colors.text, marginTop: spacing.sm },
  cta: {
    marginTop: spacing.md, alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center',
    backgroundColor: colors.accentStrong, borderRadius: radius.full,
    paddingVertical: 11, paddingHorizontal: spacing.lg,
  },
  ctaText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '700', color: colors.white },
  suffix: { color: colors.textMuted },
  free: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, color: colors.textMuted, marginTop: spacing.md },
});
