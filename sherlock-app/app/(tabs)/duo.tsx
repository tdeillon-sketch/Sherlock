import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { trackScreen, auth, loadFamily, type Family, type FamilyMember } from '../../constants/firebase';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Animated,
  AccessibilityInfo,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, spacing, radius } from '../../constants/theme';
import { DuoContext, getDuoPair, DUO_PAIRS_CONTEXT, DUO_PARENT_VIEW, DUO_PEERS_VIEW } from '../../constants/duo';
import { DUO_DATA_EN, DUO_PAIRS_CONTEXT_EN } from '../../i18n/duo_en';
import { DUO_PARENT_VIEW_EN, DUO_PEERS_VIEW_EN } from '../../i18n/duo_views_en';
import { useT } from '../../i18n';
import { withLevelGate } from '../../components/LockedFeature';
import TabScrollView from '../../components/TabScrollView';
import { IconDisc, type AppIconName } from '../../components/AppIcon';
import TypeWheel, { WHEEL_ROW, WHEEL_HEIGHT } from '../../components/TypeWheel';
import { typeColor } from '../../constants/data';
import { shortTypeName } from '../../constants/typeNames';
import { hapticLight } from '../../utils/haptics';

// ── Role ───────────────────────────────────────────────────────
// 2 roles only: 'adulte' and 'enfant'. The 'enfant' bucket covers the
// full 5–17 range (the previous 'ado' role + bucket has been removed).
type ProfileRole = 'adulte' | 'enfant';

function deriveContext(roleA: ProfileRole, roleB: ProfileRole): DuoContext {
  if (roleA === 'enfant' && roleB === 'enfant') return 'pairs';
  if (roleA === 'enfant' || roleB === 'enfant') return 'enfant';
  return 'adulte';
}

// ── Section of the result ──────────────────────────────────────
function Section({ icon, title, body, color }: {
  icon: AppIconName; title: string; body: string; color: string;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <IconDisc name={icon} size={36} tint={color} />
        <Text style={styles.sectionTitle} accessibilityRole="header">{title}</Text>
      </View>
      <Text style={styles.sectionBody}>{body}</Text>
    </View>
  );
}

// ── Adult / child, above each wheel ────────────────────────────
const ROLES: ProfileRole[] = ['adulte', 'enfant'];
function RoleSwitch({ value, onChange, label }: {
  value: ProfileRole; onChange: (r: ProfileRole) => void; label: string;
}) {
  const { t } = useT();
  return (
    <View style={styles.roles}>
      {ROLES.map((r) => {
        const on = value === r;
        const name = t(r === 'adulte' ? 'duo.roleAdulte' : 'duo.roleEnfant');
        return (
          <Pressable
            key={r}
            onPress={() => { if (!on) { hapticLight(); onChange(r); } }}
            hitSlop={{ top: 6, bottom: 6 }}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${label}, ${name}`}
            style={[styles.role, on && styles.roleOn]}
          >
            <Text
              style={[styles.roleText, on && { color: colors.white }]}
              numberOfLines={1}
              maxFontSizeMultiplier={1.4}
            >
              {name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Opens at its level (constants/levels.ts); before that, what opens it.
export default withLevelGate('duo', DuoScreen);

function DuoScreen() {
  const { t, locale } = useT();
  const isEn = locale === 'en';

  useEffect(() => { trackScreen('duo').catch(() => {}); }, []);

  // Defaults: Adulte (gauche) / Enfant (droite) — le cas d'usage le plus
  // probable dans une app destinée aux parents.
  const [roleA, setRoleA] = useState<ProfileRole>('adulte');
  const [roleB, setRoleB] = useState<ProfileRole>('enfant');
  // The wheels always show a pair, so there is always something to read:
  // yours with your first saved person as soon as the family is known.
  const [typeA, setTypeA] = useState(1);
  const [typeB, setTypeB] = useState(2);
  const touched = useRef(false);
  const onTouch = () => { touched.current = true; };
  const [turn, setTurn] = useState(0);   // +1 each time a pair is asked for

  // "Moi ↔ enfant" shortcuts from saved profiles.
  const [family, setFamily] = useState<Family | null>(null);
  useFocusEffect(
    useCallback(() => {
      const uid = auth.currentUser?.uid;
      if (uid) loadFamily(uid).then(setFamily).catch(() => {});
    }, []),
  );
  const self = family?.self?.type != null ? family.self : null;
  const others = family ? [...family.children, ...family.adults].filter((c) => c.type != null) : [];
  const quickPairs = self ? others : [];

  const showOnRight = (c: FamilyMember) => {
    setRoleB(c.kind === 'adult' ? 'adulte' : 'enfant');
    setTypeB(c.type!);
    setTurn((n) => n + 1);
  };
  const showPair = (c: FamilyMember) => {
    setRoleA('adulte');
    setTypeA(self!.type!);
    showOnRight(c);
  };
  useEffect(() => {
    if (touched.current) return;
    // Only your child saved so far: they are on the right, you turn the left.
    if (self) setTypeA(self.type!);
    if (others.length) showOnRight(others[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [family]);

  // Any choice of yours: a family read later must not move the wheels.
  const choose = <T,>(set: (v: T) => void) => (v: T) => { touched.current = true; set(v); };
  const swap = () => {
    touched.current = true;
    hapticLight();
    setTypeA(typeB); setTypeB(typeA);
    setRoleA(roleB); setRoleB(roleA);
    setTurn((n) => n + 1);
    AccessibilityInfo.announceForAccessibilityWithOptions(
      `${shortTypeName(typeB, locale)}, ${shortTypeName(typeA, locale)}`, { queue: true });
  };

  const context = deriveContext(roleA, roleB);
  // The parent-child texts are written parent first, whichever wheel the
  // parent is on.
  const parentOnRight = context === 'enfant' && roleA === 'enfant';
  const [first, second] = parentOnRight ? [typeB, typeA] : [typeA, typeB];
  const pairFr = getDuoPair(first, second);
  const pairKey = `${first}-${second}`;
  const pairEn = isEn ? DUO_DATA_EN[pairKey] : null;

  // ── Locale-aware base pair: prefer EN, fall back to FR field-by-field ──
  const pair = pairFr ? {
    pointsForts: (isEn && pairEn?.pointsForts) || pairFr.pointsForts,
    vigilances:  (isEn && pairEn?.vigilances)  || pairFr.vigilances,
    aApporte:    (isEn && pairEn?.aApporte)    || pairFr.aApporte,
    bApporte:    (isEn && pairEn?.bApporte)    || pairFr.bApporte,
    conseil:     (isEn && pairEn?.conseil)     || pairFr.conseil,
    contexte: {
      enfant: (isEn && pairEn?.contexte?.enfant) || pairFr.contexte.enfant,
      couple: (isEn && pairEn?.contexte?.couple) || pairFr.contexte.couple,
      adulte: (isEn && pairEn?.contexte?.adulte) || pairFr.contexte.adulte,
    },
  } : null;

  // ── Perspective views with field-level fallback (EN ?? FR) ──
  // Parent-child context → DUO_PARENT_VIEW (parentSoutien/parentChallenge)
  // Peers context → DUO_PEERS_VIEW (parent observing two kids/teens)
  const perspectiveView = (() => {
    if (!pairFr) return null;
    if (context === 'pairs') {
      const fr = DUO_PEERS_VIEW[pairKey];
      const en = isEn ? DUO_PEERS_VIEW_EN[pairKey] : null;
      if (!fr && !en) return null;
      return {
        pointsForts: (en?.pointsForts) || fr?.pointsForts || '',
        vigilances:  (en?.vigilances)  || fr?.vigilances  || '',
        conseil:     (en?.conseil)     || fr?.conseil     || '',
      };
    }
    if (context === 'enfant') {
      const fr = DUO_PARENT_VIEW[pairKey];
      const en = isEn ? DUO_PARENT_VIEW_EN[pairKey] : null;
      if (!fr && !en) return null;
      return {
        pointsForts:     (en?.pointsForts)     || fr?.pointsForts     || '',
        vigilances:      (en?.vigilances)      || fr?.vigilances      || '',
        conseil:         (en?.conseil)         || fr?.conseil         || '',
        parentSoutien:   (en?.parentSoutien)   || fr?.parentSoutien   || '',
        parentChallenge: (en?.parentChallenge) || fr?.parentChallenge || '',
      };
    }
    return null;
  })();

  // Resolved section content (perspective overrides default in FR only)
  const pointsForts = perspectiveView?.pointsForts ?? pair?.pointsForts ?? '';
  const vigilances  = perspectiveView?.vigilances  ?? pair?.vigilances  ?? '';
  const conseil     = perspectiveView?.conseil     ?? pair?.conseil     ?? '';
  const parentSoutien   = perspectiveView?.parentSoutien   ?? '';
  const parentChallenge = perspectiveView?.parentChallenge ?? '';

  // For 'pairs' context, peer-peer tip — locale-aware
  const pairsText = (isEn && DUO_PAIRS_CONTEXT_EN[pairKey]) || DUO_PAIRS_CONTEXT[pairKey] || pair?.conseil || '';

  const contextBodyText = (ctx: DuoContext): string => {
    if (!pair) return '';
    if (ctx === 'pairs') return pairsText;
    return pair.contexte[ctx as Exclude<DuoContext, 'pairs'>] ?? '';
  };

  const contextLabelText =
    context === 'pairs'  ? t('duo.contextPairs')  :
    context === 'enfant' ? t('duo.contextEnfant') :
                           t('duo.contextAdulte');

  // In the order of the texts (parent first), not of the wheels.
  const colorA = typeColor(first);
  const colorB = typeColor(second);

  // A new pair fades in: the text below is seen to change.
  const [fade] = useState(() => new Animated.Value(1));
  const shownPair = `${pairKey} ${context}`;
  useEffect(() => {
    fade.setValue(0.2);
    Animated.timing(fade, { toValue: 1, duration: 260, useNativeDriver: true }).start();
  }, [shownPair, fade]);

  return (
    <TabScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.titleBar}>
        <Text style={styles.screenTitle} accessibilityRole="header">{t('duo.title')}</Text>
        <Text style={styles.screenSub}>{t('duo.subtitle')}</Text>
      </View>

      {/* ── Your saved people, in one tap ── */}
      {quickPairs.length > 0 && (
        <ScrollView
          horizontal
          scrollsToTop={false}
          showsHorizontalScrollIndicator={false}
          style={styles.shortcuts}
          contentContainerStyle={styles.shortcutsRow}
        >
          {quickPairs.map((c) => {
            const roleOf = c.kind === 'adult' ? 'adulte' : 'enfant';
            const on = typeA === self!.type && typeB === c.type && roleA === 'adulte' && roleB === roleOf;
            return (
              <Pressable
                key={c.id}
                onPress={() => { touched.current = true; hapticLight(); showPair(c); }}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${t('family.me')}, ${c.name}`}
                style={({ pressed }) => [styles.shortcut, on && styles.shortcutOn, pressed && { opacity: 0.7 }]}
              >
                <View style={[styles.miniDisc, { backgroundColor: typeColor(self!.type!) }]}>
                  <Text style={styles.miniNum} maxFontSizeMultiplier={1.3}>{self!.type}</Text>
                </View>
                <View style={[styles.miniDisc, styles.miniOver, { backgroundColor: typeColor(c.type!) }]}>
                  <Text style={styles.miniNum} maxFontSizeMultiplier={1.3}>{c.type}</Text>
                </View>
                <Text style={styles.shortcutText}>{t('family.me')} ↔ {c.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* ── The two wheels ── */}
      <View style={styles.wheelsCard}>
        <View style={styles.rolesRow}>
          <RoleSwitch value={roleA} onChange={choose(setRoleA)} label={t('duo.profileA')} />
          <View style={styles.middle} />
          <RoleSwitch value={roleB} onChange={choose(setRoleB)} label={t('duo.profileB')} />
        </View>
        <View style={styles.wheels}>
          <View style={styles.window} pointerEvents="none" />
          <TypeWheel side="left" turn={turn} onTouch={onTouch} value={typeA} onChange={choose(setTypeA)} label={t('duo.profileA')} />
          <View style={styles.middle}>
            <Pressable
              onPress={swap}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={t('duo.swap')}
              style={({ pressed }) => [styles.swap, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.swapText} maxFontSizeMultiplier={1.3}>⇄</Text>
            </Pressable>
          </View>
          <TypeWheel side="right" turn={turn} onTouch={onTouch} value={typeB} onChange={choose(setTypeB)} label={t('duo.profileB')} />
        </View>
      </View>

      {/* ── What happens between them ── */}
      {pair && (
        <Animated.View style={[styles.resultCard, { opacity: fade }]}>
          <LinearGradient
            colors={[colorA + '66', colorB + '66']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.resultHeader}
          >
            <Text style={styles.resultTitle} accessibilityRole="header">
              {first} {shortTypeName(first, locale)}  ×  {second} {shortTypeName(second, locale)}
            </Text>
            <Text style={styles.resultContext}>{contextLabelText}</Text>
          </LinearGradient>

          <Section
            icon="spark"
            title={
              context === 'pairs'  ? t('duo.sectionStrengthsPairs')  :
              context === 'enfant' ? t('duo.sectionStrengthsEnfant') :
                                     t('duo.sectionStrengthsAdulte')
            }
            body={pointsForts}
            color={colorA}
          />
          <Section
            icon="care"
            title={
              context === 'pairs'  ? t('duo.sectionFrictionPairs')  :
              context === 'enfant' ? t('duo.sectionFrictionEnfant') :
                                     t('duo.sectionFrictionAdulte')
            }
            body={vigilances}
            color={colorB}
          />
          {context === 'enfant' ? (
            <>
              <Section icon="sprout" title={t('duo.sectionSupport')} body={parentSoutien} color={colorA} />
              <Section icon="self" title={t('duo.sectionChallenge')} body={parentChallenge} color={colorB} />
            </>
          ) : (
            <>
              <Section icon="gift" title={t('duo.sectionAportsAtoB', { a: typeA, b: typeB })} body={pair.aApporte} color={colorA} />
              <Section icon="gift" title={t('duo.sectionAportsBtoA', { a: typeA, b: typeB })} body={pair.bApporte} color={colorB} />
            </>
          )}
          <Section
            icon="idea"
            title={
              context === 'pairs'  ? t('duo.sectionAdvicePairs')  :
              context === 'enfant' ? t('duo.sectionAdviceEnfant') :
                                     t('duo.sectionAdviceAdulte')
            }
            body={conseil}
            color={colorA}
          />
          <Section icon="search" title={t('duo.sectionContext')} body={contextBodyText(context)} color={colorB} />
        </Animated.View>
      )}
    </TabScrollView>
  );
}

const MIDDLE_W = 42;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xl, gap: spacing.md },

  titleBar: { paddingTop: 56, paddingHorizontal: spacing.sm },
  screenTitle: { fontFamily: fonts.serif, fontSize: 28, color: colors.text },
  screenSub: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 21, color: colors.textSoft, marginTop: 2 },

  // ── Saved people ──
  shortcuts: { marginHorizontal: -spacing.md, flexGrow: 0 },
  shortcutsRow: { gap: spacing.sm, paddingHorizontal: spacing.md },
  shortcut: {
    flexDirection: 'row', alignItems: 'center', minHeight: 44,
    paddingLeft: 8, paddingRight: 14, borderRadius: 22,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  shortcutOn: { borderColor: colors.accent, backgroundColor: colors.accentFill },
  shortcutText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.text, marginLeft: spacing.sm },
  miniDisc: {
    width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: colors.surface,
  },
  miniOver: { marginLeft: -8 },
  miniNum: { fontFamily: fonts.serif, fontSize: 13, color: colors.white },

  // ── Wheels ──
  wheelsCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
    paddingTop: spacing.md, paddingBottom: spacing.sm, paddingHorizontal: 12,
  },
  rolesRow: { flexDirection: 'row', alignItems: 'center' },
  roles: {
    flex: 1, flexDirection: 'row', padding: 3, borderRadius: 19, backgroundColor: colors.bg,
  },
  role: { flex: 1, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  roleOn: { backgroundColor: colors.accentStrong },
  roleText: { fontFamily: fonts.sans, fontSize: 13, fontWeight: '600', color: colors.textSoft },
  wheels: { flexDirection: 'row', alignItems: 'center', height: WHEEL_HEIGHT, marginTop: spacing.sm },
  // Behind the wheels: where the two chosen types meet.
  window: {
    position: 'absolute', left: 0, right: 0, top: (WHEEL_HEIGHT - WHEEL_ROW) / 2 - 2, height: WHEEL_ROW + 4,
    borderRadius: (WHEEL_ROW + 4) / 2, backgroundColor: colors.subtle06, borderWidth: 1, borderColor: colors.subtle12,
  },
  middle: { width: MIDDLE_W, alignItems: 'center' },
  swap: {
    width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.subtle25,
  },
  swapText: { fontSize: 17, lineHeight: 20, color: colors.accentText },

  // ── Result ──
  resultCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
    overflow: 'hidden', paddingBottom: spacing.sm,
  },
  resultHeader: { paddingVertical: spacing.md, paddingHorizontal: spacing.md, alignItems: 'center' },
  resultTitle: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 28, color: colors.white, textAlign: 'center' },
  resultContext: { fontFamily: fonts.sans, fontSize: 13, color: colors.text, marginTop: 2, textAlign: 'center' },
  section: { paddingHorizontal: spacing.md, paddingVertical: spacing.md },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  sectionTitle: { flex: 1, fontFamily: fonts.serif, fontSize: 17, lineHeight: 23, color: colors.text },
  sectionBody: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 24, color: colors.textSoft },
});
