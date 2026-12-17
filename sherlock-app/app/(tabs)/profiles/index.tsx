import React, { useCallback, useEffect, useRef, useState } from 'react';
import { auth, trackScreen, loadFamily, isAnonymousUser, type Family, type FamilyMember } from '../../../constants/firebase';
import { openSignIn } from '../../../constants/authGate';
import {
  View,
  Text,
  Pressable,
  AccessibilityInfo,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { colors, fonts, spacing, radius } from '../../../constants/theme';
import { TYPES, typeColor } from '../../../constants/data';
import { TYPES as TYPES_V3 } from '../../../constants/quiz_v3';
import type { EnneaType } from '../../../constants/quiz_v3';
import { TYPES_EN } from '../../../i18n/types_en';
import { useT, getTypeText } from '../../../i18n';
import { requestSecondOpinion } from '../../../constants/quizIntent';
import { useUnlocked } from '../../../constants/levels';
import { withLevelGate, LockedSuffix, lockedA11y } from '../../../components/LockedFeature';
import { instinctName } from '../../../constants/instincts';
import { DeeperLink } from '../../../components/SheetParts';
import TabScrollView from '../../../components/TabScrollView';
import AppIcon from '../../../components/AppIcon';
import EnneagramCircle from '../../../components/EnneagramCircle';

/** "Le Battant" / "The Achiever", as on the type's own page. */
function fullTypeName(type: number, locale: 'fr' | 'en'): string {
  const v3 = TYPES_V3[type as EnneaType];
  return v3 ? getTypeText(v3, 'name', locale) : (TYPES[type - 1]?.name ?? '');
}

// Opens at its level (constants/levels.ts); before that, what opens it.
export default withLevelGate('profiles', ProfilesScreen);

function ProfilesScreen() {
  const { width } = useWindowDimensions();
  const { t, locale } = useT();
  // The family map opens at level 3 (two people typed); greyed before.
  const mapOpen = useUnlocked('familyMap');
  // The type shown under the circle: yours once it is known.
  const [shown, setShown] = useState(1);
  const touched = useRef(false);
  const [family, setFamily] = useState<Family | null>(null);
  const [familyLoaded, setFamilyLoaded] = useState(false);
  useEffect(() => { trackScreen('profiles').catch(() => {}); }, []);

  // Refresh "Ma famille" whenever the tab regains focus (a quiz may have
  // just saved someone).
  useFocusEffect(
    useCallback(() => {
      const uid = auth.currentUser?.uid;
      if (!uid) { setFamilyLoaded(true); return; }
      loadFamily(uid)
        .then((f) => {
          setFamily(f);
          if (f.self?.type && !touched.current) setShown(f.self.type);
        })
        .catch(() => {})
        .finally(() => setFamilyLoaded(true));
    }, []),
  );

  const familyMembers = family
    ? [...(family.self ? [family.self] : []), ...family.adults, ...family.children].filter((m) => m.type != null)
    : [];

  const anonymous = isAnonymousUser();

  const memberRow = (m: FamilyMember) => {
    const type = m.type as number;
    // The page adapts to the person (only an opaque id in the URL).
    const href = `/profiles/${type}?who=${m.kind}&member=${encodeURIComponent(m.id)}`
      + (m.wingType ? `&wing=${m.wingType}` : '');
    const opinion = m.kind === 'self' ? m.secondOpinion : null;
    const who = m.kind === 'adult'
      ? t('subject.procheTitle')
      : m.kind === 'child' && m.age != null ? t('subject.yearsOld', { n: m.age }) : null;
    const details = [
      who,
      m.instinct ? instinctName(m.instinct, locale) : null,
      m.triptych ? `${t('deepen.triptych.kicker')} ${m.triptych.join('-')}` : null,
    ].filter(Boolean).join(' · ').replace(/^./, (c) => c.toUpperCase());   // "age 12" in English
    return (
      <React.Fragment key={m.id}>
        <Pressable
          onPress={() => router.push(href as never)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
        >
          <View style={[styles.badge, { backgroundColor: typeColor(type) }]}>
            <Text style={styles.badgeNum} maxFontSizeMultiplier={1.3}>{type}</Text>
          </View>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>{m.kind === 'self' ? t('family.me') : m.name}</Text>
            <Text style={styles.rowType}>
              {fullTypeName(type, locale)}{m.wingType ? ` · ${type}w${m.wingType}` : ''}
            </Text>
            {details ? <Text style={styles.rowDetail}>{details}</Text> : null}
            {opinion && (
              <Text style={styles.rowDetail}>
                {opinion.agree
                  ? t('family.seenByCloseAgree', { t: opinion.observerTop })
                  : t('family.seenByClose', { t: opinion.observerTop })}
              </Text>
            )}
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
        {m.kind === 'self' && (
          <Pressable
            onPress={() => { requestSecondOpinion(); router.navigate('/quiz' as never); }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.secondBtn, pressed && { opacity: 0.7 }]}
          >
            <AppIcon name="observe" size={20} />
            <Text style={styles.linkText}>{t('second.againCta')}</Text>
          </Pressable>
        )}
        <View style={styles.separator} />
      </React.Fragment>
    );
  };

  // ── Ma famille (saved profiles) ──
  // Nothing until the first load has answered, so a typed family never sees
  // the "take the quiz" empty state flash.
  const familySection = !familyLoaded ? null : (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">{t('family.title')}</Text>
      {familyMembers.length > 0 ? (
        <View style={styles.group}>
          {familyMembers.map(memberRow)}
          {/* Greyed until level 3: it opens on what opens it. */}
          <Pressable
            onPress={() => router.push('/family-map' as never)}
            accessibilityRole="button"
            accessibilityLabel={mapOpen ? undefined : lockedA11y(t, t('familyMap.cta'), 'familyMap')}
            style={({ pressed }) => [styles.mapRow, pressed && styles.rowPressed]}
          >
            <View style={!mapOpen && { opacity: 0.45 }}><AppIcon name="map" size={20} /></View>
            <Text style={[styles.linkText, styles.rowText, !mapOpen && { color: colors.textDim }]}>
              {t('familyMap.cta')}
              {mapOpen ? '' : <LockedSuffix feature="familyMap" />}
            </Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </View>
      ) : (
        <View style={[styles.group, styles.empty]}>
          <Text style={styles.emptyText}>{t('family.emptyHint')}</Text>
          <Pressable
            onPress={() => router.push('/quiz' as never)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.ctaText}>{t('family.emptyCta')}  →</Text>
          </Pressable>
        </View>
      )}
      {anonymous && (
        <View style={styles.anon}>
          <Text style={styles.anonText}>{t('family.anonHint')}</Text>
          <Pressable
            onPress={openSignIn}
            accessibilityRole="button"
            style={({ pressed }) => [styles.anonLink, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.linkText}>{t('family.anonCta')}  →</Text>
          </Pressable>
        </View>
      )}
    </View>
  );

  const shownName = fullTypeName(shown, locale);
  const shortText = (n: number) => (locale === 'en' && TYPES_EN[n]?.short) || TYPES[n - 1].short;

  return (
    <TabScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title} accessibilityRole="header">{t('tabs.profiles')}</Text>
      <Text style={styles.subtitle}>{t('profilesList.subtitle')}</Text>

      {familySection}

      {/* ── The nine types ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">{t('profilesList.title')}</Text>
        <Text style={styles.hint}>{t('profilesList.hint')}</Text>
        <View style={styles.circle}>
          <EnneagramCircle
            size={Math.min(width - spacing.md * 2, 420)}
            selected={shown}
            onSelect={(n) => {
              touched.current = true;
              setShown(n);
              AccessibilityInfo.announceForAccessibilityWithOptions(
                `${fullTypeName(n, locale)}. ${shortText(n)}`, { queue: true });
            }}
          />
        </View>
        <Pressable
          onPress={() => router.push(`/profiles/${shown}` as never)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.typeCard, { borderColor: typeColor(shown) }, pressed && styles.rowPressed]}
        >
          <View style={styles.typeHead}>
            <View style={[styles.badge, { backgroundColor: typeColor(shown) }]}>
              <Text style={styles.badgeNum} maxFontSizeMultiplier={1.3}>{shown}</Text>
            </View>
            <Text style={styles.typeName}>{shownName}</Text>
          </View>
          <Text style={styles.typeShort}>{shortText(shown)}</Text>
          <Text style={styles.linkText}>{t('common.seeProfile')}</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">{t('deepen.cardTitle')}</Text>
        <DeeperLink
          title={t('deepen.instinct.title')}
          value={t('deepen.instinct.browseAll')}
          onPress={() => router.push('/instincts' as never)}
        />
        <DeeperLink
          title={t('deepen.triptych.title')}
          value={t('deepen.triptych.browseAll')}
          onPress={() => router.push('/triptych' as never)}
        />
      </View>
    </TabScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { paddingTop: 56, paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  title: { fontFamily: fonts.serif, fontSize: 28, color: colors.text, paddingHorizontal: spacing.sm },
  subtitle: {
    fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.textSoft,
    marginTop: 2, paddingHorizontal: spacing.sm,
  },
  section: { marginTop: spacing.lg },
  sectionTitle: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 28, color: colors.text, paddingHorizontal: spacing.sm },
  hint: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSoft, paddingHorizontal: spacing.sm },
  linkText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.accentText },
  chevron: { fontFamily: fonts.sans, fontSize: 24, color: colors.textMuted },

  // ── Ma famille: one card, a line per person ──
  group: {
    marginTop: spacing.sm, borderRadius: radius.lg, overflow: 'hidden',
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: spacing.md },
  rowPressed: { backgroundColor: colors.bgLight },
  rowText: { flex: 1 },
  badge: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  badgeNum: { fontFamily: fonts.serif, fontSize: 20, color: colors.white },
  rowTitle: { fontFamily: fonts.sans, fontSize: 16, fontWeight: '600', color: colors.text },
  rowType: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSoft },
  rowDetail: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textMuted },
  // Lines up with the text of the row it belongs to.
  secondBtn: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 44, marginTop: -8,
    paddingLeft: spacing.md + 44 + 12, paddingRight: spacing.md,
  },
  separator: { height: 1, marginLeft: spacing.md + 44 + 12, backgroundColor: colors.subtle06 },
  mapRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingHorizontal: spacing.md },
  empty: { padding: spacing.md, gap: spacing.md },
  emptyText: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.textSoft },
  cta: {
    minHeight: 48, alignItems: 'center', justifyContent: 'center',
    borderRadius: 24, backgroundColor: colors.accentStrong,
  },
  ctaText: { fontFamily: fonts.sans, fontSize: 15, fontWeight: '700', color: colors.white },
  anon: { marginTop: spacing.sm, paddingHorizontal: spacing.sm },
  anonText: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSoft },
  anonLink: { minHeight: 44, justifyContent: 'center' },

  // ── The nine types ──
  circle: { alignItems: 'center', marginTop: spacing.sm },
  typeCard: {
    marginTop: spacing.sm, padding: spacing.md, gap: spacing.sm, borderRadius: radius.lg,
    backgroundColor: colors.surface, borderWidth: 1,
  },
  typeHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  typeName: { flex: 1, fontFamily: fonts.serif, fontSize: 20, lineHeight: 28, color: colors.text },
  typeShort: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.textSoft },
});
