import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, AccessibilityInfo } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { colors, fonts, spacing, radius } from '../../constants/theme';
import { typeColor } from '../../constants/data';
import { useT } from '../../i18n';
import { openFeedbackEmail } from '../../utils/feedback';
import { auth, getUserData, isAdmin, onAuthChange, trackScreen } from '../../constants/firebase';
import { useLevelState, isUnlocked, FEATURE_LEVEL, type Feature } from '../../constants/levels';
import { openNewTest } from '../../constants/quizIntent';
import { LevelBars, lockedA11y } from '../../components/LockedFeature';
import TabScrollView from '../../components/TabScrollView';
import { JournalTeaser } from '../../components/JournalCard';
import AppIcon, { IconDisc, type AppIconName } from '../../components/AppIcon';

// ═══════════════════════════════════════════════════════════════
//  HOME
//
//  Little to read, everything one tap away:
//    what this app is for → the next step → the parts of the app → the
//    question of the day → what you can reach → why this app (Thomas).
//  Levels (constants/levels.ts): every part is listed, the ones not open
//  yet greyed with their level (they open on a screen that says which test
//  opens them). "Next step" is the next level until level 3, then "where to
//  start" for someone who has not taken their own test; the question of the
//  day comes with the journal, at level 3.
// ═══════════════════════════════════════════════════════════════

// The parts of the app. The four tabs reuse their tab label (tabs.*) so the
// home never drifts from the tab bar.
const PARTS: { icon: AppIconName; tint: string; titleKey: string; descKey: string; route: string; feature?: Feature }[] = [
  { icon: 'quiz',     tint: colors.accent, titleKey: 'tabs.quiz',        descKey: 'home.quizShort',     route: '/quiz' },
  { icon: 'profiles', tint: typeColor(5),  titleKey: 'tabs.profiles',    descKey: 'home.profilesShort', route: '/profiles',    feature: 'profiles' },
  { icon: 'duo',      tint: typeColor(4),  titleKey: 'tabs.duo',         descKey: 'home.duoShort',      route: '/duo',         feature: 'duo' },
  { icon: 'game',     tint: typeColor(3),  titleKey: 'tabs.celebrities', descKey: 'home.gameShort',     route: '/celebrities', feature: 'game' },
  { icon: 'map',      tint: typeColor(9),  titleKey: 'home.guideMapTitle', descKey: 'home.mapShort',    route: '/family-map',  feature: 'familyMap' },
];

// Texts stored as one string with blank lines between paragraphs.
const paragraphs = (s: string) => s.split('\n\n').map((p) => p.trim()).filter(Boolean);

export default function HomeScreen() {
  const { t } = useT();
  const [admin, setAdmin] = useState(isAdmin(auth.currentUser));
  const { level, self } = useLevelState();

  // Re-evaluate admin status when auth changes
  useEffect(() => {
    return onAuthChange((u) => setAdmin(isAdmin(u)));
  }, []);

  // Track screen view (analytics)
  useEffect(() => {
    trackScreen('home').catch(() => {});
  }, []);

  const [whyOpen, setWhyOpen] = useState(false);
  // Opened: VoiceOver goes to the start of the text, not to what follows it.
  const whyStart = useRef<React.ComponentRef<typeof Text>>(null);
  useEffect(() => {
    if (whyOpen && whyStart.current) AccessibilityInfo.sendAccessibilityEvent(whyStart.current, 'focus');
  }, [whyOpen]);

  // Level 3: what the account in use is missing. Asked of its results, not of
  // the counts on this phone, which can belong to someone else or predate the
  // levels. Until they have answered, nothing is suggested.
  const [missing, setMissing] = useState<'all' | 'own' | null>(null);
  useFocusEffect(
    useCallback(() => {
      const uid = auth.currentUser?.uid;
      if (level < 3 || !uid) return;
      let alive = true;
      getUserData(uid)
        .then((d) => {
          if (!alive) return;
          const tests = d?.quizResults ?? [];
          setMissing(
            tests.some((r) => r?.mode === 'adulte') ? null
              : tests.length || (d as any)?.childProfiles?.length ? 'own' : 'all',
          );
        })
        .catch(() => {});
      return () => { alive = false; };
    }, [level]),
  );

  // ── The next step: the next level, or where to start ──
  const nextStep = level < 3
    ? {
        title: t(level === 1 ? 'levels.l1Title' : 'levels.l2Title'),
        body: t(level === 1 ? 'levels.l1Body' : self ? 'levels.l2BodySelf' : 'levels.l2BodyOther'),
      }
    : !missing ? null
    : missing === 'all' ? { title: t('home.startTitle'), body: t('home.startBody') }
    : { title: t('home.ownTitle'), body: t('home.ownBody') };
  const nextSection = nextStep && (
    <View style={[styles.card, styles.nextCard]}>
      {level < 3 && (
        <View style={styles.levelRow} accessible accessibilityLabel={t('levels.kicker', { n: level })}>
          <Text style={styles.kicker}>{t('levels.kicker', { n: level })}</Text>
          <LevelBars level={level} />
        </View>
      )}
      <Text style={styles.nextTitle} accessibilityRole="header">{nextStep.title}</Text>
      <Text style={styles.nextBody}>{nextStep.body}</Text>
      <Pressable
        onPress={() => openNewTest()}
        accessibilityRole="button"
        style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}
      >
        <Text style={styles.ctaText}>{t('levels.cta')}  →</Text>
      </Pressable>
      {level < 3 && <Text style={styles.free}>{t('levels.free')}</Text>}
    </View>
  );

  // ── The parts of the app: four tiles, then the family map ──
  const part = (p: typeof PARTS[number], wide: boolean) => {
    const open = !p.feature || isUnlocked(p.feature, level);
    const badge = !open && p.feature && (
      <Text style={styles.levelPill} maxFontSizeMultiplier={1.4}>{t('locked.badge', { n: FEATURE_LEVEL[p.feature] })}</Text>
    );
    const fade = !open && styles.lockedFade;
    // Level 1: someone close cannot be tested yet.
    const desc = t(p.icon === 'quiz' && !isUnlocked('proche', level) ? 'home.quizShortL1' : p.descKey);
    const texts = (
      <>
        <Text style={[styles.partTitle, !open && styles.lockedText]}>{t(p.titleKey)}</Text>
        <Text style={[styles.partDesc, !open && styles.lockedText]}>{desc}</Text>
      </>
    );
    return (
      <Pressable
        key={p.route}
        onPress={() => router.push(p.route as never)}
        accessibilityRole="button"
        accessibilityLabel={`${open || !p.feature ? t(p.titleKey) : lockedA11y(t, t(p.titleKey), p.feature)}. ${desc}`}
        style={({ pressed }) => [styles.card, wide ? styles.wide : styles.tile, !open && styles.locked, pressed && styles.pressed]}
      >
        {open && (
          <LinearGradient
            colors={[p.tint + '4d', p.tint + '0d']}
            start={{ x: 0, y: 0 }}
            end={wide ? { x: 1, y: 0 } : { x: 0.6, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        )}
        {wide ? (
          <>
            <IconDisc name={p.icon} size={52} style={fade} />
            <View style={styles.flex}>{texts}</View>
            {badge || <Text style={styles.chevron}>›</Text>}
          </>
        ) : (
          <>
            <View style={styles.tileHead}>
              <IconDisc name={p.icon} size={52} style={fade} />
              {badge}
            </View>
            <View>{texts}</View>
          </>
        )}
      </Pressable>
    );
  };

  return (
    <TabScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Top bar (brand + account) ── */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.brandSquare}>
            <Text style={styles.brandSquareLetter} allowFontScaling={false}>5</Text>
          </View>
          <Text style={styles.brandLabel}>{t('home.brandLabel')}</Text>
        </View>
        <View style={styles.topBarRight}>
          {admin && (
            <Pressable
              onPress={() => router.push('/admin' as never)}
              accessibilityRole="button"
              accessibilityLabel="Admin"
              style={({ pressed }) => [styles.adminBtn, pressed && { opacity: 0.6 }]}
              hitSlop={10}
            >
              <Text style={styles.adminBtnText}>★</Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => router.push('/account' as never)}
            accessibilityRole="button"
            accessibilityLabel={t('account.title')}
            style={({ pressed }) => [styles.accountBtn, pressed && { opacity: 0.6 }]}
            hitSlop={10}
          >
            <AppIcon name="account" size={22} />
          </Pressable>
        </View>
      </View>

      <View style={styles.intro}>
        <Text style={styles.introTitle} accessibilityRole="header">{t('home.introTitle')}</Text>
        <Text style={styles.introBody}>{t('home.introBody')}</Text>
      </View>

      {nextSection}

      <View style={styles.parts}>
        <View style={styles.tileRow}>{PARTS.slice(0, 2).map((p) => part(p, false))}</View>
        <View style={styles.tileRow}>{PARTS.slice(2, 4).map((p) => part(p, false))}</View>
        {part(PARTS[4], true)}
      </View>

      {isUnlocked('journal', level) && <View style={styles.journal}><JournalTeaser /></View>}

      {/* ── What you can reach by going deep ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">{t('home.reachTitle')}</Text>
        {paragraphs(t('home.reachBody')).map((p, i) => (
          <View key={i} style={styles.reachRow}>
            <View style={[styles.reachDot, { backgroundColor: [colors.accent, typeColor(5), typeColor(3)][i % 3] }]} />
            <Text style={styles.reachText}>{p}</Text>
          </View>
        ))}
      </View>

      {/* ── Why this app: a few lines, the whole text on demand ── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">{t('home.whyTitle')}</Text>
        {whyOpen
          ? paragraphs(t('home.whyBody')).map((p, i) => <Text key={i} ref={i === 0 ? whyStart : undefined} style={styles.whyBody}>{p}</Text>)
          : <Text style={styles.whyLead}>{t('home.whyLead')}</Text>}
        {!whyOpen && (
          <Pressable
            onPress={() => setWhyOpen(true)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.link, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.linkText}>{t('home.whyMore')}</Text>
          </Pressable>
        )}
        <Text style={styles.whySignature}>{t('home.whySignature')}</Text>
      </View>

      <Pressable
        onPress={() => openFeedbackEmail(t)}
        accessibilityRole="link"
        style={({ pressed }) => [styles.feedback, pressed && { opacity: 0.6 }]}
      >
        <AppIcon name="mail" size={22} line={colors.accentText} />
        <Text style={[styles.linkText, styles.flex]}>{t('feedback.homeLink')}</Text>
      </Pressable>
    </TabScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { paddingBottom: spacing.xxl + spacing.xl },

  // ── Top bar ──
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 56, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandSquare: {
    width: 30, height: 30, borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  brandSquareLetter: {
    fontFamily: fonts.serifItalic, fontSize: 16, fontWeight: '500', color: colors.white,
  },
  brandLabel: {
    fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted,
    letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: '600',
  },
  topBarRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  accountBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  adminBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  adminBtnText: { color: colors.white, fontSize: 18, fontWeight: '700' },

  // ── Shared ──
  flex: { flex: 1 },
  pressed: { opacity: 0.8, transform: [{ scale: 0.985 }] },
  card: {
    borderRadius: radius.lg, overflow: 'hidden',
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.subtle12,
  },
  section: { marginHorizontal: spacing.lg, marginTop: spacing.xl },
  sectionTitle: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 28, color: colors.text },
  link: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  linkText: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, fontWeight: '600', color: colors.accentText },
  chevron: { fontSize: 24, color: colors.textMuted },

  // ── What this app is for ──
  intro: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg },
  introTitle: { fontFamily: fonts.serifItalic, fontSize: 32, lineHeight: 41, color: colors.text },
  introBody: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 24, color: colors.textSoft, marginTop: spacing.sm },

  // ── Next step ──
  nextCard: {
    marginHorizontal: spacing.md, marginBottom: 12, padding: 20,
    backgroundColor: colors.accentFill, borderColor: colors.accent,
  },
  levelRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: spacing.sm, marginBottom: spacing.sm,
  },
  kicker: { fontFamily: fonts.sans, fontSize: 13, fontWeight: '700', color: colors.accentText },
  nextTitle: { fontFamily: fonts.serif, fontSize: 21, lineHeight: 28, color: colors.text },
  nextBody: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.textSoft, marginTop: 4 },
  cta: {
    minHeight: 48, marginTop: spacing.md, alignItems: 'center', justifyContent: 'center',
    borderRadius: 24, backgroundColor: colors.accentStrong,
  },
  ctaText: { fontFamily: fonts.sans, fontSize: 15, fontWeight: '700', color: colors.white },
  free: {
    fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSoft,
    textAlign: 'center', marginTop: 12,
  },

  // ── The parts of the app ──
  parts: { paddingHorizontal: spacing.md, gap: 12 },
  tileRow: { flexDirection: 'row', gap: 12 },
  tile: { flex: 1, padding: spacing.md, justifyContent: 'space-between', gap: 20 },
  tileHead: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'flex-start', justifyContent: 'space-between' },
  wide: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: spacing.md },
  partTitle: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 27, color: colors.text },
  partDesc: { fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 19, color: colors.textSoft, marginTop: 2 },
  // Not open yet: greyed, with the level that opens it
  locked: { backgroundColor: 'transparent' },
  lockedFade: { opacity: 0.45 },
  lockedText: { color: colors.textMuted },
  levelPill: {
    fontFamily: fonts.sans, fontSize: 12, fontWeight: '600', color: colors.textSoft,
    borderWidth: 1, borderColor: colors.subtle25, borderRadius: 12,
    paddingHorizontal: 8, paddingVertical: 3, overflow: 'hidden',
  },

  journal: { marginHorizontal: spacing.md, marginTop: 12 },

  // ── Reach ──
  reachRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  reachDot: { width: 10, height: 10, borderRadius: 5, marginTop: 7 },
  reachText: { flex: 1, fontFamily: fonts.sans, fontSize: 15.5, lineHeight: 23, color: colors.textSoft },

  // ── Why this app ──
  whyLead: { fontFamily: fonts.serifItalic, fontSize: 18, lineHeight: 28, color: colors.textSoft, marginTop: spacing.sm },
  whyBody: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 24, color: colors.textSoft, marginTop: spacing.md },
  whySignature: { fontFamily: fonts.serifItalic, fontSize: 22, color: colors.text, marginTop: spacing.sm },
  feedback: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44,
    marginHorizontal: spacing.lg, marginTop: spacing.lg,
  },
});
