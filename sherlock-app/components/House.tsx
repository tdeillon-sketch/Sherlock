// ═══════════════════════════════════════════════════════════════
//  HOUSE — the Home screen's picture: one house at night, nine windows,
//  one way of living in the world behind each. The same moment happens to
//  everyone; touching a window lights it and lets you in: what is thought
//  there, what it means there, and what it can open in you.
//  A window that has been entered stays lit until the moment changes. The
//  windows of the saved family are lit from the start, with their names.
// ═══════════════════════════════════════════════════════════════

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo, Animated, Easing, PanResponder, Pressable, StyleSheet, Text, View, useWindowDimensions,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, fonts, spacing, radius } from '../constants/theme';
import { typeColor } from '../constants/data';
import { ROOMS } from '../constants/rooms';
import { shortTypeName } from '../constants/typeNames';
import type { Moment } from '../constants/windows';
import { useT } from '../i18n';
import Figure, { FigureDisc } from './Figure';
import { hapticLight, hapticSelection } from '../utils/haptics';
import { focusOn } from '../utils/a11y';

const TYPES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const ROWS = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
const INSIDE = '#0b1a27';   // dry: the rain stays outside
const LINE = 'rgba(200,216,232,0.35)';
const GAP = 12;
const PAD = 16;
const ROOF = 58;

/** Is "reduce motion" on? Asked once, before the first animation. */
const reduceMotion = () => AccessibilityInfo.isReduceMotionEnabled().catch(() => false);

function HouseWindow({ spot, type, w, h, on, visited, names, delay, onPress }: {
  spot: (view: React.ComponentRef<typeof View> | null) => void;
  type: number; w: number; h: number; on: boolean; visited: boolean; names: string[]; delay: number; onPress: () => void;
}) {
  const { t, locale } = useT();
  const color = typeColor(type);
  const [light] = useState(() => new Animated.Value(0));
  const first = useRef(true);
  useEffect(() => {
    let alive = true;
    let running: Animated.CompositeAnimation | null = null;
    const play = (a: Animated.CompositeAnimation) => { running = a; a.start(); };
    const to = (toValue: number, duration: number) => Animated.timing(light, { toValue, duration, easing: Easing.out(Easing.quad), useNativeDriver: true });
    const rest = on ? 1 : 0;
    const opening = first.current;
    first.current = false;
    if (!opening) play(to(rest, 350));
    // At the opening, a light goes through the house, window after window.
    else reduceMotion().then((still) => {
      if (!alive) return;
      if (still) light.setValue(rest);
      else play(Animated.sequence([Animated.delay(250 + delay), to(1, 260), Animated.delay(160), to(rest, 700)]));
    });
    // Stopped, not only replaced: a sequence would go on and put it out again.
    return () => { alive = false; running?.stop(); };
  }, [on]);
  const name = shortTypeName(type, locale);
  const figure = h - 10;
  return (
    <Pressable
      ref={spot}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[name, ...names].join(', ')}
      accessibilityHint={t('home.windowHint')}
      accessibilityState={{ selected: visited }}
      style={({ pressed }) => [{ width: w }, pressed && { transform: [{ scale: 0.96 }] }]}
    >
      <View style={[styles.pane, { width: w, height: h, borderColor: color }]}>
        <Figure drawing={ROOMS[type - 1]} size={figure} ink={color} behind={INSIDE} />
        <Animated.View style={[styles.lit, { backgroundColor: color, opacity: light }]}>
          <Figure drawing={ROOMS[type - 1]} size={figure} behind={color} />
        </Animated.View>
      </View>
      <Text style={[styles.label, names.length > 0 && styles.labelName]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} maxFontSizeMultiplier={1.3}>
        {names.length ? names.join(', ') : name}
      </Text>
    </Pressable>
  );
}

export default function House({ moment, entered, onEnter, residents, onMore }: {
  moment: Moment;
  /** Windows already entered for this moment. */
  entered: readonly number[];
  onEnter: (type: number) => void;
  /** First names of the saved family, by type. */
  residents: Record<number, string[]>;
  /** The whole profile of a type; absent while the profiles are locked. */
  onMore?: (type: number) => void;
}) {
  const { t, locale } = useT();
  const screen = useWindowDimensions();
  const width = Math.min(screen.width - spacing.md * 2, 460);
  const w = Math.floor((width - PAD * 2 - GAP * 2) / 3);
  const h = Math.round(w * 0.86);

  const [open, setOpen] = useState<number | null>(null);
  const [houseH, setHouseH] = useState(0);
  const [cardH, setCardH] = useState(0);
  const rowY = useRef<number[]>([0, 0, 0]);
  const [grow] = useState(() => new Animated.Value(0));
  const [turn] = useState(() => new Animated.Value(1));
  const from = useRef({ x: 0, y: 0 });      // centre of the window, from the centre of the card
  const voice = useRef<React.ComponentRef<typeof Text>>(null);

  /** The window is closing: an arrow tapped meanwhile must not open another. */
  const leaving = useRef(false);

  // Another moment: everyone is back behind their window.
  useEffect(() => { leaving.current = true; setOpen(null); grow.setValue(0); }, [moment.id]);

  const focusVoice = () => focusOn(voice.current);
  const windows = useRef<Record<number, React.ComponentRef<typeof View> | null>>({});

  const enter = (n: number) => {
    leaving.current = false;
    hapticLight();
    const col = (n - 1) % 3;
    const row = Math.floor((n - 1) / 3);
    from.current = {
      x: PAD + col * (w + GAP) + w / 2 - width / 2,
      y: ROOF + rowY.current[row] + h / 2 - houseH / 2,
    };
    setOpen(n);
    turn.setValue(1);
    onEnter(n);
    reduceMotion().then((still) => {
      Animated.timing(grow, { toValue: 1, duration: still ? 0 : 380, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true })
        .start(focusVoice);
    });
  };

  const leave = () => {
    leaving.current = true;
    const came = open;
    hapticSelection();
    reduceMotion().then((still) => {
      Animated.timing(grow, { toValue: 0, duration: still ? 0 : 260, easing: Easing.in(Easing.quad), useNativeDriver: true })
        .start(({ finished }) => { 
          if (!finished) return;
          setOpen(null);
          // VoiceOver goes back to the window it came from, once the house is readable again.
          requestAnimationFrame(() => { if (came != null) focusOn(windows.current[came]); });
        });
    });
  };

  const next = (step: 1 | -1) => {
    if (open == null || leaving.current) return;
    const n = ((open - 1 + step + 9) % 9) + 1;
    hapticSelection();
    Animated.timing(turn, { toValue: 0, duration: 110, useNativeDriver: true }).start(() => {
      if (leaving.current) return;
      from.current = { x: 0, y: 0 };
      setOpen(n);
      onEnter(n);
      Animated.timing(turn, { toValue: 1, duration: 220, useNativeDriver: true }).start(focusVoice);
    });
  };
  const nextRef = useRef(next);
  nextRef.current = next;
  // A sideways swipe goes to the neighbour; up and down stays the page's.
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy) * 1.8,
    onPanResponderRelease: (_, g) => { if (Math.abs(g.dx) > 45) nextRef.current(g.dx < 0 ? 1 : -1); },
  }), []);

  const texts = open != null ? moment.windows[open - 1] : null;
  const shut = open == null;

  return (
    <View style={{ width, alignSelf: 'center', minHeight: shut ? undefined : Math.max(cardH, houseH) }}>
      {/* ── The house ── */}
      <Animated.View
        onLayout={(e) => setHouseH(e.nativeEvent.layout.height)}
        pointerEvents={shut ? 'auto' : 'none'}
        accessibilityElementsHidden={!shut}
        importantForAccessibility={shut ? 'auto' : 'no-hide-descendants'}
        style={{ opacity: grow.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 0.15, 0] }) }}
      >
        <Svg width={width} height={ROOF + 1} style={styles.roof}>
          <Path d={`M${width * 0.76} ${ROOF * 0.5}V10H${width * 0.82}V${ROOF * 0.63}`} stroke={LINE} strokeWidth={1.5} strokeLinejoin="round" fill="none" />
          <Path d={`M1 ${ROOF}L${width / 2 - 8} 5Q${width / 2} 1 ${width / 2 + 8} 5L${width - 1} ${ROOF}`} stroke={LINE} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" fill={INSIDE} />
        </Svg>
        <View style={styles.wall}>
          {ROWS.map((row, r) => (
            <View key={r} style={styles.row} onLayout={(e) => { rowY.current[r] = e.nativeEvent.layout.y; }}>
              {row.map((n) => (
                <HouseWindow
                  key={n} spot={(v) => { windows.current[n] = v; }} type={n} w={w} h={h}
                  on={entered.includes(n) || !!residents[n]}
                  visited={entered.includes(n)}
                  names={residents[n] ?? []}
                  delay={(n - 1) * 110}
                  onPress={() => enter(n)}
                />
              ))}
            </View>
          ))}
        </View>
      </Animated.View>

      {/* ── Inside one window ── */}
      {open != null && texts && (
        <Animated.View
          {...pan.panHandlers}
          onLayout={(e) => setCardH(e.nativeEvent.layout.height)}
          onAccessibilityEscape={leave}
          accessibilityViewIsModal
          style={[
            styles.card,
            {
              minHeight: houseH, borderColor: typeColor(open),
              opacity: grow.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 1, 1] }),
              transform: [
                { translateX: grow.interpolate({ inputRange: [0, 1], outputRange: [from.current.x, 0] }) },
                { translateY: grow.interpolate({ inputRange: [0, 1], outputRange: [from.current.y, 0] }) },
                { scale: grow.interpolate({ inputRange: [0, 1], outputRange: [w / width, 1] }) },
              ],
            },
          ]}
        >
          <Animated.View style={[styles.inside, { opacity: turn }]}>
            <View style={styles.texts}>
              <View style={styles.head}>
                <FigureDisc drawing={ROOMS[open - 1]} color={typeColor(open)} size={92} />
                <View style={styles.headText}>
                  <Text ref={voice} accessibilityRole="header" style={styles.name}>{shortTypeName(open, locale)}</Text>
                  {!!residents[open] && <Text style={styles.lives}>{t('home.livesHere', { names: residents[open].join(', ') })}</Text>}
                </View>
              </View>
              <Text style={styles.voice}>{locale === 'fr' ? `« ${texts.voice} »` : `“${texts.voice}”`}</Text>
              <Text style={styles.here}>{texts.here}</Text>
              <View style={[styles.openRow, { borderLeftColor: typeColor(open) }]}>
                <Text style={styles.openText}>{texts.open}</Text>
              </View>
              {onMore && (
                <Pressable onPress={() => onMore(open)} accessibilityRole="link" accessibilityLabel={t('home.windowMore')} style={({ pressed }) => [styles.more, pressed && { opacity: 0.6 }]}>
                  <Text style={styles.moreText}>{t('home.windowMore')}  →</Text>
                </Pressable>
              )}
            </View>
          </Animated.View>
          <View style={styles.controls}>
            <Pressable onPress={() => next(-1)} accessibilityRole="button" accessibilityLabel={t('home.windowPrev')} style={({ pressed }) => [styles.arrow, pressed && { opacity: 0.6 }]}>
              <Text style={styles.arrowText} allowFontScaling={false}>‹</Text>
            </Pressable>
            <Pressable onPress={leave} accessibilityRole="button" style={({ pressed }) => [styles.shut, pressed && { opacity: 0.6 }]}>
              <Text style={styles.shutText} maxFontSizeMultiplier={1.5}>{t('home.windowClose')}</Text>
            </Pressable>
            <Pressable onPress={() => next(1)} accessibilityRole="button" accessibilityLabel={t('home.windowNext')} style={({ pressed }) => [styles.arrow, pressed && { opacity: 0.6 }]}>
              <Text style={styles.arrowText} allowFontScaling={false}>›</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  roof: { marginBottom: -1 },
  wall: {
    backgroundColor: INSIDE,
    paddingHorizontal: PAD, paddingTop: PAD, paddingBottom: 10, gap: 8,
    borderWidth: 1.5, borderTopWidth: 0, borderColor: LINE,
    borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg,
  },
  row: { flexDirection: 'row', gap: GAP },
  pane: {
    overflow: 'hidden', borderRadius: 14, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'flex-end',
  },
  lit: { position: 'absolute', top: -2, bottom: 0, left: -2, right: -2, alignItems: 'center', justifyContent: 'flex-end' },
  label: { fontFamily: fonts.sans, fontSize: 11, lineHeight: 17, color: colors.textSoft, textAlign: 'center', marginTop: 4 },
  labelName: { color: colors.white, fontWeight: '700' },

  card: {
    position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden',
    borderRadius: radius.lg, borderWidth: 1, backgroundColor: colors.surface,
  },
  inside: { flexGrow: 1 },
  texts: { padding: 20, paddingBottom: 0 },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headText: { flex: 1 },
  name: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 28, color: colors.text },
  lives: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSoft },
  voice: { fontFamily: fonts.serifItalic, fontSize: 23, lineHeight: 32, color: colors.white, marginTop: spacing.md },
  here: { fontFamily: fonts.sans, fontSize: 15.5, lineHeight: 23, color: colors.textSoft, marginTop: 10 },
  openRow: { borderLeftWidth: 3, paddingLeft: 12, marginTop: 14 },
  openText: { fontFamily: fonts.sans, fontSize: 15.5, lineHeight: 23, color: colors.white },
  more: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', marginTop: 4 },
  moreText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.accentText },
  controls: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 8 },
  arrow: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  arrowText: { fontSize: 32, lineHeight: 36, color: colors.textSoft },
  shut: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  shutText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.textSoft },
});
