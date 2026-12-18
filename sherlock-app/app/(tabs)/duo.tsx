// ═══════════════════════════════════════════════════════════════
//  DUO — what happens between two people, and what to do with it. Two saved
//  people by their first names, or any two types on the wheels ("Explorer").
//  Three moments: it's stuck, repair, get closer (components/DuoMoments.tsx).
// ═══════════════════════════════════════════════════════════════

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { auth, loadFamily, saveDeepening, trackScreen, type Family, type FamilyMember } from '../../constants/firebase';
import { colors, fonts, spacing, radius } from '../../constants/theme';
import { typeColor } from '../../constants/data';
import { shortTypeName } from '../../constants/typeNames';
import {
  buildInstinctGroups, buildTriptychGroups, centerOf, scoreInstincts, scoreTriptych, stepsToSave,
  type DeepenAnswers, type DeepenGroup, type DeepenKind, type Deepening, type Instinct,
} from '../../constants/deepen';
import { instinctName } from '../../constants/instincts';
import type { AgeBand, EnneaType } from '../../constants/quiz_v3';
import { openNewTest } from '../../constants/quizIntent';
import { consumeDuo } from '../../constants/duoIntent';
import { useT } from '../../i18n';
import { withLevelGate } from '../../components/LockedFeature';
import TabScrollView from '../../components/TabScrollView';
import AppIcon, { type AppIconName } from '../../components/AppIcon';
import DeepenFlow from '../../components/DeepenFlow';
import DuoThread from '../../components/DuoThread';
import { DuoCloser, DuoRepair, DuoStuck } from '../../components/DuoMoments';
import TypeWheel, { WHEEL_ROW, WHEEL_HEIGHT } from '../../components/TypeWheel';
import { hapticLight, hapticSelection, hapticSuccess } from '../../utils/haptics';
import { sayAfter } from '../../utils/a11y';
import {
  familyPairs, goodLine, orderOf, relationOf, voicesOf,
  type DuoMoment, type DuoPerson, type Voices,
} from '../../utils/duo';

type Role = 'adult' | 'child';
/** One side of the duo: a saved person, or a type on a wheel. */
interface Side { role: Role; type: number; member: FamilyMember | null }
/** What was chosen on this screen for a person, kept while the app is open. */
interface Picked { type: number; instinct?: Instinct; voices?: Voices }

const MOMENTS: { key: DuoMoment; icon: AppIconName }[] = [
  { key: 'stuck', icon: 'care' },
  { key: 'repair', icon: 'mend' },
  { key: 'closer', icon: 'close' },
];

const sideOf = (m: FamilyMember): Side => ({ role: m.kind === 'child' ? 'child' : 'adult', type: m.type!, member: m });

// ── Adult / child, above each wheel ────────────────────────────
function RoleSwitch({ value, onChange, name }: { value: Role; onChange: (r: Role) => void; name: string }) {
  const { t } = useT();
  return (
    <View style={styles.roles}>
      {(['adult', 'child'] as const).map((r) => {
        const on = value === r;
        const text = t(r === 'adult' ? 'duo.roleAdulte' : 'duo.roleEnfant');
        return (
          <Pressable
            key={r}
            onPress={() => { if (!on) { hapticLight(); onChange(r); } }}
            hitSlop={{ top: 6, bottom: 6 }}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${name}, ${text}`}
            style={[styles.role, on && styles.roleOn]}
          >
            <Text style={[styles.roleText, on && { color: colors.white }]} numberOfLines={1} maxFontSizeMultiplier={1.4}>{text}</Text>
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
  const { top } = useSafeAreaInsets();
  useEffect(() => { trackScreen('duo').catch(() => {}); }, []);

  // The most likely case in an app for parents: an adult, then a child.
  const [left, setLeft] = useState<Side>({ role: 'adult', type: 1, member: null });
  const [right, setRight] = useState<Side>({ role: 'child', type: 7, member: null });
  const [exploring, setExploring] = useState(true);
  const [turn, setTurn] = useState(0);          // +1 each time the wheels are set from outside
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrollY = useRef(0);
  const touched = useRef(false);
  // A duo asked for from another screen, waiting for the family to be read.
  const asked = useRef<[string, string] | null>(null);
  // The saved duo on screen: if one of the two is deleted, show another duo.
  const onScreen = useRef<[string, string] | null>(null);
  const touch = () => { touched.current = true; asked.current = null; };

  const [picked, setPicked] = useState<Record<string, Picked>>({});
  const [family, setFamily] = useState<Family | null>(null);
  const members = useMemo(
    () => (family ? [...(family.self ? [family.self] : []), ...family.children, ...family.adults].filter((m) => m.type != null) : []),
    [family],
  );
  const pairs = useMemo(() => familyPairs(members), [members]);

  const showPair = useCallback(([a, b]: [FamilyMember, FamilyMember]) => {
    setLeft(sideOf(a));
    setRight(sideOf(b));
    setExploring(false);
    setTurn((n) => n + 1);
    onScreen.current = [a.id, b.id];
  }, []);

  // A step saved since the last reading wins over what was tapped here.
  const lastFamily = useRef<Family | null>(null);
  const receive = useCallback((next: Family) => {
    const all = (f: Family | null) => (f ? [...(f.self ? [f.self] : []), ...f.children, ...f.adults] : []);
    const before = new Map(all(lastFamily.current).map((m) => [m.id, m]));
    lastFamily.current = next;
    setPicked((picks) => {
      const out = { ...picks };
      for (const m of all(next)) {
        const was = before.get(m.id);
        if (!was || !out[m.id]) continue;
        const kept = { ...out[m.id] };
        if (m.instinct && m.instinct !== was.instinct) delete kept.instinct;
        if (m.triptych && m.triptych.join() !== was.triptych?.join()) delete kept.voices;
        out[m.id] = kept;
      }
      return out;
    });
    setFamily(next);
  }, []);

  // Not read (offline): say so, rather than "take a test" to someone who has
  // already saved their family.
  const [load, setLoad] = useState<'wait' | 'ok' | 'failed'>('wait');
  const read = useCallback(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) { setLoad('ok'); return; }
    loadFamily(uid)
      .then((f) => { receive(f); setLoad('ok'); })
      .catch(() => setLoad((was) => (was === 'ok' ? was : 'failed')));
  }, [receive]);

  useFocusEffect(useCallback(() => {
    read();
    return () => { asked.current = null; };
  }, [read]));

  // The family is known (or read again): a duo asked for from another screen,
  // else the first one, else the only known person on their wheel.
  useFocusEffect(useCallback(() => {
    asked.current = consumeDuo() ?? asked.current;
    const ask = asked.current;
    if (!family) return;
    if (ask) {
      const pair = pairs.find(([a, b]) => ask.includes(a.id) && ask.includes(b.id));
      if (pair) {
        asked.current = null;
        touched.current = true;
        setStep(null);
        showPair(pair);
        scroll.current?.scrollTo({ y: 0, animated: false });
        scrollY.current = 0;
        return;
      }
    }
    // Someone on screen took another test, or was deleted.
    const fresh = (s: Side): Side => {
      if (!s.member) return s;
      const m = members.find((x) => x.id === s.member!.id);
      return m ? sideOf(m) : { ...s, member: null };
    };
    setLeft(fresh); setRight(fresh);
    // Questions left open on a person who is gone, or on a type they no longer have.
    setStep((s) => (s && !members.some((m) => m.id === s.member.id && (s.kind === 'instinct' || m.type === s.member.type)) ? null : s));
    if (onScreen.current && !onScreen.current.every((id) => members.some((m) => m.id === id))) {
      onScreen.current = null;
      touched.current = false;
    }
    if (pairs.length === 0) setExploring(true);
    if (touched.current) return;
    if (pairs.length) { showPair(pairs[0]); return; }
    const only = members[0];
    if (!only) return;
    if (only.kind === 'self') setLeft(sideOf(only)); else setRight(sideOf(only));
    setTurn((n) => n + 1);
  }, [family, members, pairs, showPair]));

  // ── The two people, as the texts speak of them ──
  const keyOf = (s: Side, side: 'left' | 'right') => s.member?.id ?? side;
  const relation = relationOf(left.role, right.role);
  // The texts go from the adult to the child, and from you to anyone else,
  // whichever wheel they are on.
  const turned = (relation === 'parentChild' && left.role === 'child')
    || (relation === 'adults' && right.member?.kind === 'self');
  const [sideA, sideB] = turned ? [right, left] : [left, right];
  const [keyA, keyB] = turned ? [keyOf(right, 'right'), keyOf(left, 'left')] : [keyOf(left, 'left'), keyOf(right, 'right')];

  const personOf = (s: Side, key: string, first: boolean): DuoPerson => {
    const saved = picked[key];
    const own = saved && saved.type === s.type ? saved : null;
    const m = s.member;
    const voices = voicesOf(s.type, m?.triptych, own?.voices);
    const reader = m ? m.kind === 'self' : first && s.role === 'adult';
    const common = !m || m.kind === 'self';
    const name = m && m.kind !== 'self' ? m.name
      : reader ? t('duo.youInline')
        : relation === 'children' ? t(!first && sideA.type === s.type && !sideA.member ? 'duo.otherN' : 'duo.theN', { n: s.type })
          : t(s.role === 'child' ? 'duo.yourChild' : 'duo.theOther');
    return {
      reader, type: s.type, name, common, voices,
      wing: m?.wingType ?? null,
      instinct: own?.instinct ?? m?.instinct ?? null,
      order: orderOf(s.type, voices, m?.triptych, m?.wingType ?? null),
    };
  };
  const a = personOf(sideA, keyA, true);
  const b = personOf(sideB, keyB, false);
  const keep = (key: string, type: number, what: (p: Picked) => Picked) =>
    setPicked((all) => ({ ...all, [key]: what(all[key]?.type === type ? all[key] : { type }) }));
  const pick = (side: 'a' | 'b', what: (p: Picked) => Picked) =>
    (side === 'a' ? keep(keyA, sideA.type, what) : keep(keyB, sideB.type, what));

  // ── The wheels ──
  const set = (which: typeof setLeft, side: 'left' | 'right') => (change: Partial<Side>) => {
    touch();
    which((s) => ({ ...s, ...change, member: null }));
    setPicked(({ [side]: _gone, ...rest }) => rest);
  };
  const changeLeft = set(setLeft, 'left');
  const changeRight = set(setRight, 'right');
  const swap = () => {
    touch();
    hapticLight();
    setLeft(right); setRight(left);
    setPicked(({ left: l, right: r, ...rest }) => ({ ...rest, ...(r ? { left: r } : {}), ...(l ? { right: l } : {}) }));
    setTurn((n) => n + 1);
    AccessibilityInfo.announceForAccessibilityWithOptions(
      `${shortTypeName(right.type, locale)}, ${shortTypeName(left.type, locale)}`, { queue: true });
  };

  // ── The optional steps, started from here for a saved person ──
  const [step, setStep] = useState<{ kind: DeepenKind; member: FamilyMember; groups: DeepenGroup[] } | null>(null);
  // Their answers did not choose anything: said under the questions.
  const [even, setEven] = useState<{ id: string; kind: DeepenKind } | null>(null);
  const evenOf = (s: Side) => (even && s.member?.id === even.id ? even.kind : null);
  const bandOf = (m: FamilyMember): AgeBand => (m.kind === 'self' ? 'adulte' : m.kind === 'child' ? 'enfant' : 'adulte-obs');
  const askFor = (kind: DeepenKind, side: 'a' | 'b') => {
    const m = (side === 'a' ? sideA : sideB).member;
    if (!m?.lastDate || (kind === 'triptych' && !m.scores)) return null;
    return () => {
      touch();
      setStep({
        kind, member: m,
        groups: kind === 'instinct'
          ? buildInstinctGroups(bandOf(m))
          : buildTriptychGroups(m.type as EnneaType, bandOf(m), m.scores ?? {}),
      });
    };
  };
  const finishStep = (answers: DeepenAnswers) => {
    if (!step) return;
    const { kind, member, groups } = step;
    const mine = (what: (p: Picked) => Picked) => keep(member.id, member.type!, what);
    const added: Deepening = kind === 'instinct' ? scoreInstincts(groups, answers) : scoreTriptych(member.type as EnneaType, groups, answers);
    setStep(null);
    hapticSuccess();
    const nothing = added.instinctEven || added.triptychEven;
    setEven(nothing ? { id: member.id, kind } : null);
    sayAfter(nothing ? t(`deepen.${kind}.even`)
      : added.instincts ? `${t('deepen.instinct.kicker')}, ${instinctName(added.instincts[0], locale)}`
        : `${t('deepen.triptych.kicker')}, ${(added.triptych ?? []).join(', ')}`);
    if (added.instincts) mine((p) => ({ ...p, instinct: added.instincts![0] }));
    if (added.triptych) {
      const voices: Voices = Object.fromEntries(added.triptych.map((n) => [centerOf(n), n]));
      mine((p) => ({ ...p, voices }));
    }
    const uid = auth.currentUser?.uid;
    const steps = stepsToSave(added);
    if (!uid || !Object.keys(steps).length) return;
    const at = member.lastDate;
    saveDeepening(uid, member.kind === 'self' ? { quizAt: at, entryAt: null } : { quizAt: null, entryAt: at }, steps)
      .then(() => loadFamily(uid)).then(receive).catch(() => {});
  };

  // ── The moment being read ──
  const [moment, setMoment] = useState<DuoMoment>('stuck');
  const barY = useRef(0);
  const [viewport, setViewport] = useState(0);
  const [barHeight, setBarHeight] = useState(0);
  const openMoment = (m: DuoMoment) => {
    if (m === moment) return;
    hapticSelection();
    setMoment(m);
    if (scrollY.current > barY.current) scroll.current?.scrollTo({ y: barY.current, animated: false });
  };

  // Another pair fades in: the text is seen to change.
  const [fade] = useState(() => new Animated.Value(1));
  const shown = `${keyA}${a.type} ${keyB}${b.type} ${relation}`;
  useEffect(() => {
    fade.setValue(0.2);
    Animated.timing(fade, { toValue: 1, duration: 260, useNativeDriver: true }).start();
  }, [shown, moment, fade]);

  // The chosen duo stays in sight in the row, also when asked from elsewhere.
  const row = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const chipX = useRef<Record<string, number>>({});
  const chosen = exploring ? null : `${left.member?.id}-${right.member?.id}`;
  useEffect(() => {
    const x = chosen ? chipX.current[chosen] : undefined;
    if (x != null) row.current?.scrollTo({ x: Math.max(0, x - spacing.md), animated: true });
  }, [chosen]);

  const pairName = ([x, y]: [FamilyMember, FamilyMember]) =>
    t('duo.pair', { a: x.kind === 'self' ? t('duo.you') : x.name, b: y.name });

  return (
    <View style={styles.screen}>
    <View style={{ flex: 1, paddingTop: top }} accessibilityElementsHidden={!!step}>
      <TabScrollView
        ref={scroll}
        stickyHeaderIndices={[1]}
        scrollsToTop={!step}
        onScroll={(e) => { scrollY.current = e.nativeEvent.contentOffset.y; }}
        scrollEventThrottle={32}
        onLayout={(e) => setViewport(e.nativeEvent.layout.height)}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View onLayout={(e) => { barY.current = e.nativeEvent.layout.height; }}>
          <View style={styles.titleRow}>
            <Text style={styles.screenTitle} accessibilityRole="header">{t('duo.title')}</Text>
            {pairs.length > 0 && (
              <Pressable
                onPress={() => { touch(); onScreen.current = null; hapticLight(); setExploring(true); setTurn((n) => n + 1); }}
                accessibilityRole="button"
                accessibilityState={{ selected: exploring }}
                style={({ pressed }) => [styles.duo, exploring && styles.duoOn, pressed && { opacity: 0.7 }]}
              >
                <AppIcon name="search" size={20} tint="none" />
                <Text style={styles.duoText}>{t('duo.explore')}</Text>
              </Pressable>
            )}
          </View>

          {load === 'failed' && (
            <View style={styles.notLoaded}>
              <Text style={styles.notLoadedText} accessibilityRole="alert">{t('familyMap.loadError')}</Text>
              <Pressable onPress={() => { setLoad('wait'); read(); }} accessibilityRole="button" style={({ pressed }) => [styles.addNames, pressed && { opacity: 0.7 }]}>
                <Text style={styles.addNamesText}>{t('familyMap.retry')}</Text>
              </Pressable>
            </View>
          )}

          {/* ── Your duos, by first name ── */}
          {pairs.length > 0 && (
            <ScrollView
              ref={row}
              horizontal
              scrollsToTop={false}
              showsHorizontalScrollIndicator={false}
              style={styles.duos}
              contentContainerStyle={styles.duosRow}
            >
              {pairs.map((p) => {
                const key = `${p[0].id}-${p[1].id}`;
                const on = key === chosen;
                return (
                  <Pressable
                    key={key}
                    onLayout={(e) => {
                      const { x } = e.nativeEvent.layout;
                      chipX.current[key] = x;
                      // New, or pushed along by someone just added.
                      if (on) row.current?.scrollTo({ x: Math.max(0, x - spacing.md), animated: false });
                    }}
                    onPress={() => { touch(); hapticLight(); showPair(p); }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    style={({ pressed }) => [styles.duo, on && styles.duoOn, pressed && { opacity: 0.7 }]}
                  >
                    <View style={[styles.mini, { backgroundColor: typeColor(p[0].type!) }]} />
                    <View style={[styles.mini, styles.miniOver, { backgroundColor: typeColor(p[1].type!) }]} />
                    <Text style={styles.duoText}>{pairName(p)}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          {/* ── Any two types ── */}
          {exploring && (
            <View style={styles.wheelsCard}>
              <View style={styles.rolesRow}>
                <RoleSwitch value={left.role} onChange={(role) => changeLeft({ role })} name={t('duo.profileA')} />
                <View style={styles.middle} />
                <RoleSwitch value={right.role} onChange={(role) => changeRight({ role })} name={t('duo.profileB')} />
              </View>
              <View style={styles.wheels}>
                <View style={styles.window} pointerEvents="none" />
                <TypeWheel side="left" turn={turn} onTouch={touch} value={left.type} onChange={(type) => changeLeft({ type })} label={t('duo.profileA')} />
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
                <TypeWheel side="right" turn={turn} onTouch={touch} value={right.type} onChange={(type) => changeRight({ type })} label={t('duo.profileB')} />
              </View>
            </View>
          )}

          <Animated.View style={[styles.scene, exploring && { paddingTop: 0 }, { opacity: fade }]}>
            <DuoThread a={turned ? b : a} b={turned ? a : b} moment={moment} small={exploring} />
            <Text style={styles.good}>{goodLine(relation, a, b, locale)}</Text>
            {sideA.member?.kind === 'adult' && relation !== 'children' && (
              <Text style={styles.readAs}>{t('duo.readAs', { name: a.name })}</Text>
            )}
          </Animated.View>
        </View>

        {/* ── The moments: this bar stays on screen while reading (the outer
            view is the one the list pins, it cannot be the row itself) ── */}
        <View onLayout={(e) => setBarHeight(e.nativeEvent.layout.height)}>
          <View style={styles.bar} accessibilityRole="tablist">
            {MOMENTS.map(({ key, icon }) => {
              const on = key === moment;
              return (
                <Pressable
                  key={key}
                  onPress={() => openMoment(key)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  style={({ pressed }) => [styles.tab, on && styles.tabOn, pressed && { opacity: 0.7 }]}
                >
                  <AppIcon name={icon} size={22} line={on ? colors.text : colors.textMuted} tint={on ? colors.accent : 'none'} />
                  <Text style={[styles.tabText, on && styles.tabTextOn]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.25}>
                    {t(`duo.${key}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Animated.View key={shown} style={[styles.moment, { opacity: fade, minHeight: Math.max(0, viewport - barHeight) }]}>
          {moment === 'stuck' && <DuoStuck rel={relation} a={a} b={b} />}
          {moment === 'repair' && <DuoRepair rel={relation} a={a} b={b} />}
          {moment === 'closer' && (
            <DuoCloser
              rel={relation} a={a} b={b} turned={turned}
              even={{ a: evenOf(sideA), b: evenOf(sideB) }}
              // A second tap takes the choice out.
              onInstinct={(side, instinct) => pick(side, (p) => ({ ...p, instinct: p.instinct === instinct ? undefined : instinct }))}
              onVoice={(side, center, type) => pick(side, (p) => {
                const { [center]: was, ...rest } = p.voices ?? {};
                return { ...p, voices: was === type ? rest : { ...rest, [center]: type } };
              })}
              askInstinct={{ a: askFor('instinct', 'a'), b: askFor('instinct', 'b') }}
              askVoices={{ a: askFor('triptych', 'a'), b: askFor('triptych', 'b') }}
            />
          )}
          <Text style={styles.footer}>{t('duo.footer')}</Text>
          {load === 'ok' && pairs.length === 0 && (
            <Pressable onPress={() => openNewTest()} accessibilityRole="button" accessibilityLabel={t('duo.addNames')} style={({ pressed }) => [styles.addNames, pressed && { opacity: 0.7 }]}>
              <Text style={styles.addNamesText}>{t('duo.addNames')}  →</Text>
            </Pressable>
          )}
        </Animated.View>
      </TabScrollView>
    </View>
    {/* Over the page, which stays where it was for when the questions end. */}
    {step && (
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]}>
        <DeepenFlow
          key={step.kind} kind={step.kind} band={bandOf(step.member)} groups={step.groups}
          onDone={finishStep} onCancel={() => setStep(null)}
        />
      </View>
    )}
    </View>
  );
}

const MIDDLE_W = 42;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingBottom: spacing.xl },
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', paddingLeft: spacing.lg, paddingRight: spacing.md },
  screenTitle: { fontFamily: fonts.serif, fontSize: 28, lineHeight: 38, color: colors.text },

  notLoaded: { paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
  notLoadedText: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.text },

  // ── Your duos ──
  duos: { flexGrow: 0, marginTop: spacing.sm },
  duosRow: { gap: spacing.sm, paddingHorizontal: spacing.md },
  duo: {
    flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingHorizontal: 14, borderRadius: 22,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  duoOn: { borderColor: colors.accent, backgroundColor: colors.accentFill },
  duoText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.text, marginLeft: spacing.sm },
  mini: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: colors.surface },
  miniOver: { marginLeft: -6 },

  // ── Wheels ──
  wheelsCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
    marginHorizontal: spacing.md, marginTop: spacing.md,
    paddingTop: spacing.md, paddingBottom: spacing.sm, paddingHorizontal: 12,
  },
  rolesRow: { flexDirection: 'row', alignItems: 'center' },
  roles: { flex: 1, flexDirection: 'row', padding: 3, borderRadius: 19, backgroundColor: colors.bg },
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

  // ── The two people ──
  scene: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.md },
  good: { fontFamily: fonts.serifItalic, fontSize: 16.5, lineHeight: 25, color: colors.text, marginTop: spacing.md },
  readAs: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textMuted, marginTop: spacing.sm },

  // ── The moments ──
  bar: {
    flexDirection: 'row', backgroundColor: colors.bg, paddingHorizontal: spacing.sm,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  tab: {
    flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center', gap: 3,
    paddingHorizontal: 2, borderBottomWidth: 2.5, borderBottomColor: 'transparent',
  },
  tabOn: { borderBottomColor: colors.accent },
  tabText: { fontFamily: fonts.sans, fontSize: 13, fontWeight: '500', color: colors.textMuted },
  tabTextOn: { color: colors.text, fontWeight: '700' },
  moment: { paddingHorizontal: spacing.lg },
  footer: { fontFamily: fonts.serifItalic, fontSize: 14, lineHeight: 21, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
  addNames: {
    minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: spacing.md,
    borderRadius: radius.full, borderWidth: 1, borderColor: colors.accent, paddingHorizontal: spacing.md,
  },
  addNamesText: { fontFamily: fonts.sans, fontSize: 14.5, fontWeight: '600', color: colors.accentText, textAlign: 'center' },
});
