import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, View, Text, Pressable, StyleSheet } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { colors, fonts, spacing, radius } from '../../constants/theme';
import { useT } from '../../i18n';
import { auth, isAdmin, loadFamily, onAuthChange, trackScreen, type Family, type FamilyMember } from '../../constants/firebase';
import { useLevelState, isUnlocked } from '../../constants/levels';
import { openNewTest } from '../../constants/quizIntent';
import { openDuo } from '../../constants/duoIntent';
import { MOMENTS, momentOfDay } from '../../constants/windows';
import TabScrollView from '../../components/TabScrollView';
import House from '../../components/House';
import NightSky from '../../components/NightSky';
import AppIcon from '../../components/AppIcon';

// ═══════════════════════════════════════════════════════════════
//  HOME
//
//  One idea, shown rather than explained: not everybody lives in the world
//  the same way. One moment of family life, one house, nine windows
//  (components/House). Under the house, one thing to do at most: find your
//  own window, then someone else's, then look at what happens between two
//  people of the family. The tabs below already lead to the rest.
// ═══════════════════════════════════════════════════════════════

const isTyped = (m: FamilyMember | null): m is FamilyMember => !!m && m.type != null && m.type >= 1 && m.type <= 9;

export default function HomeScreen() {
  const { t, locale } = useT();
  const [admin, setAdmin] = useState(isAdmin(auth.currentUser));
  const { level, self } = useLevelState();

  // Another account: its own family, not the one of before.
  const [family, setFamily] = useState<Family | null>(null);
  useEffect(() => onAuthChange((u) => { setAdmin(isAdmin(u)); setFamily(null); }), []);

  useEffect(() => {
    trackScreen('home').catch(() => {});
  }, []);

  useFocusEffect(
    useCallback(() => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      let alive = true;
      loadFamily(uid)
        .then((f) => { if (alive && auth.currentUser?.uid === uid) setFamily(f); })
        .catch(() => {});
      return () => { alive = false; };
    }, []),
  );

  // ── The moment: one a day, another on demand ──
  const moments = MOMENTS[locale];
  const [at, setAt] = useState(() => momentOfDay(new Date()));
  const [entered, setEntered] = useState<number[]>([]);
  const moment = moments[at % moments.length];
  const another = () => {
    const n = (at + 1) % moments.length;
    setEntered([]);
    setAt(n);
    AccessibilityInfo.announceForAccessibility(moments[n].text);
  };
  // The app can stay open overnight: the next day brings its own moment.
  const day = useRef(new Date().toDateString());
  const refreshDay = useCallback(() => {
    const now = new Date();
    if (now.toDateString() === day.current) return;
    day.current = now.toDateString();
    setEntered([]);
    setAt(momentOfDay(now));
  }, []);
  useFocusEffect(refreshDay);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') refreshDay(); });
    return () => sub.remove();
  }, [refreshDay]);

  // ── Who lives behind which window ──
  const others = useMemo(() => (family ? [...family.children, ...family.adults].filter(isTyped) : []), [family]);
  const me = isTyped(family?.self ?? null) ? family!.self : null;
  const residents = useMemo(() => {
    const by: Record<number, string[]> = {};
    if (me) by[me.type as number] = [t('home.you')];
    others.forEach((m) => { (by[m.type as number] ??= []).push(m.name); });
    return by;
  }, [me, others, locale]);

  const left = 9 - entered.length;
  const hint = left === 9 ? t('home.hintStart') : left === 0 ? t('home.hintAll') : left === 1 ? t('home.hintOne') : t('home.hintLeft', { n: left });

  // ── One thing to do, at most ──
  const someone = others.length ? others[at % others.length] : null;
  const step =
    level === 1 || (level === 3 && family && !me)
      ? { title: t('home.ownTitle'), body: t('home.ownBody'), cta: t('levels.cta'), go: () => openNewTest() }
    : level === 2 || (family && !someone)
      ? { title: t(level === 2 && !self ? 'home.ownTitle' : 'home.secondTitle'), body: level === 2 ? t(self ? 'levels.l2BodySelf' : 'levels.l2BodyOther') : t('home.secondBody'), cta: t('levels.cta'), go: () => openNewTest() }
    : me && someone
      ? {
          title: t(me.type === someone.type ? 'home.pairSame' : 'home.pairOther', { name: someone.name }),
          body: t('home.pairBody'), cta: t('home.pairCta'), go: () => openDuo(me.id, someone.id),
        }
    : null;

  return (
    <TabScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <NightSky height={760} rain={moment.id === 'rain'} />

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

      <Text style={styles.title} accessibilityRole="header">{t('home.title')}</Text>

      <View style={styles.moment}>
        <View style={styles.flex}>
          <Text style={styles.momentKicker}>{t('home.momentKicker')}</Text>
          <Text style={styles.momentText}>{moment.text}</Text>
        </View>
        <Pressable
          onPress={another}
          accessibilityRole="button"
          accessibilityLabel={t('home.another')}
          style={({ pressed }) => [styles.another, pressed && { opacity: 0.6 }]}
        >
          <AppIcon name="again" size={22} />
        </Pressable>
      </View>

      <House
        moment={moment}
        entered={entered}
        onEnter={(n) => setEntered((e) => (e.includes(n) ? e : [...e, n]))}
        residents={residents}
        onMore={isUnlocked('profiles', level) ? (n) => router.push(`/profiles/${n}` as never) : undefined}
      />

      <Text style={styles.hint}>{hint}</Text>
      <Text style={styles.closing}>{t('home.closing')}</Text>

      {step && (
        <View style={styles.step}>
          <Text style={styles.stepTitle} accessibilityRole="header">{step.title}</Text>
          <Text style={styles.stepBody}>{step.body}</Text>
          <Pressable onPress={step.go} accessibilityRole="button" accessibilityLabel={step.cta} style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}>
            <Text style={styles.ctaText}>{step.cta}  →</Text>
          </Pressable>
        </View>
      )}
    </TabScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { paddingBottom: spacing.xl },
  flex: { flex: 1 },

  // ── Top bar ──
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 56, paddingHorizontal: spacing.lg,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandSquare: {
    width: 30, height: 30, borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  brandSquareLetter: { fontFamily: fonts.serifItalic, fontSize: 16, fontWeight: '500', color: colors.white },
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
  adminBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  adminBtnText: { color: colors.white, fontSize: 18, fontWeight: '700' },

  title: {
    fontFamily: fonts.serifItalic, fontSize: 27, lineHeight: 36, color: colors.white,
    paddingHorizontal: spacing.lg, marginTop: spacing.md,
  },

  // ── The moment ──
  moment: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.lg, marginTop: 12, marginBottom: 6 },
  momentKicker: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSoft },
  momentText: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 25, color: colors.accentLight },
  another: {
    width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.subtle25,
  },

  hint: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSoft, textAlign: 'center', marginTop: 12, paddingHorizontal: spacing.lg },
  closing: {
    fontFamily: fonts.serifItalic, fontSize: 21, lineHeight: 30, color: colors.text, textAlign: 'center',
    marginTop: spacing.xl, paddingHorizontal: spacing.xl,
  },

  // ── One thing to do ──
  step: {
    margin: spacing.md, marginTop: spacing.xl, padding: 20, borderRadius: radius.lg,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.subtle12,
  },
  stepTitle: { fontFamily: fonts.serif, fontSize: 21, lineHeight: 29, color: colors.text },
  stepBody: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.textSoft, marginTop: 4 },
  cta: {
    minHeight: 48, marginTop: spacing.md, alignItems: 'center', justifyContent: 'center',
    borderRadius: 24, backgroundColor: colors.accentStrong,
  },
  ctaText: { fontFamily: fonts.sans, fontSize: 15, fontWeight: '700', color: colors.white },
});
