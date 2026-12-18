// ═══════════════════════════════════════════════════════════════
//  DUO THREAD — the two people of a duo, and what holds them together.
//  The thread has three strands (gut, heart, head). It trembles when things
//  get stuck, ties itself back together when you repair, and hangs loose when
//  you come closer: there, a voice the two people share is drawn in colour.
// ═══════════════════════════════════════════════════════════════

import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, fonts, spacing } from '../constants/theme';
import { typeColor } from '../constants/data';
import { shortTypeName } from '../constants/typeNames';
import { useT } from '../i18n';
import { CENTER_ORDER, label, type DuoMoment, type DuoPerson } from '../utils/duo';

const DISC = 64;
const SMALL = 44;        // under the wheels, which already show the types
const HEIGHT = 92;
const POINTS = 96;
const MID = HEIGHT / 2;

type Point = [number, number];

/** One strand (-1, 0, 1) at rest in each moment, x from 0 to 1. */
function strand(moment: DuoMoment, s: number, width: number): Point[] {
  return Array.from({ length: POINTS + 1 }, (_, i): Point => {
    const u = i / POINTS;
    const hold = Math.sin(Math.PI * u);            // the two ends do not move
    if (moment === 'stuck') {
      return [u * width, MID + s * 2 * hold + Math.sin(u * Math.PI * 14 + s) * 7 * hold * hold];
    }
    if (moment === 'closer') {
      return [u * width, MID + (15 + s * 11) * hold - 6 * hold];
    }
    // A knot: two strands make a loop, one above, one below, and cross.
    if (s === 0) return [u * width, MID];
    const inLoop = Math.min(1, Math.max(0, (u - 0.25) / 0.5));
    const turn = 2 * Math.PI * inLoop;
    const middle = width / 2 - s * 11;
    const reach = 30;
    const x = u < 0.25 ? (u / 0.25) * (middle - reach)
      : u > 0.75 ? middle + reach + ((u - 0.75) / 0.25) * (width - middle - reach)
        : middle - reach + 2 * reach * inLoop + 27 * Math.sin(turn);
    return [x, MID + s * 16 * (1 - Math.cos(turn))];
  });
}

/** How much of each moment is in the drawing. */
type Mix = Record<DuoMoment, number>;
const only = (m: DuoMoment): Mix => ({ stuck: 0, repair: 0, closer: 0, [m]: 1 });
const MOMENTS: readonly DuoMoment[] = ['stuck', 'repair', 'closer'];

function blend(mix: Mix, s: number, width: number): Point[] {
  const parts = MOMENTS.filter((m) => mix[m] > 0).map((m) => ({ w: mix[m], points: strand(m, s, width) }));
  return parts[0].points.map((_, i): Point => [
    parts.reduce((sum, p) => sum + p.w * p.points[i][0], 0),
    parts.reduce((sum, p) => sum + p.w * p.points[i][1], 0),
  ]);
}

const toPath = (points: Point[]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

function Disc({ person, side, size }: { person: DuoPerson; side: 'left' | 'right'; size: number }) {
  const { locale } = useT();
  return (
    <View style={[styles.person, side === 'right' && { alignItems: 'flex-end' }]}>
      <View style={[styles.disc, { width: size, height: size, borderRadius: size / 2, backgroundColor: typeColor(person.type) }]}>
        <Text style={[styles.discText, size === SMALL && styles.discSmall]} maxFontSizeMultiplier={1.2}>{person.type}</Text>
      </View>
      <Text style={[styles.name, side === 'right' && { textAlign: 'right' }]} numberOfLines={1} maxFontSizeMultiplier={1.5}>{label(person)}</Text>
      {size === DISC && <Text style={[styles.type, side === 'right' && { textAlign: 'right' }]} numberOfLines={1} maxFontSizeMultiplier={1.4}>{shortTypeName(person.type, locale)}</Text>}
    </View>
  );
}

export default function DuoThread({ a, b, moment, small = false }: { a: DuoPerson; b: DuoPerson; moment: DuoMoment; small?: boolean }) {
  const { t, locale } = useT();
  const said = (p: DuoPerson) => `${label(p)}, ${t('result.type')} ${p.type}, ${shortTypeName(p.type, locale)}`;
  const size = small ? SMALL : DISC;
  const [width, setWidth] = useState(0);
  // From the drawing of one moment to the next: redrawn at each frame.
  const [mix, setMix] = useState<Mix>(() => only(moment));
  const drawn = useRef(mix);
  const shown = useRef(moment);
  useEffect(() => {
    if (shown.current === moment) return;
    shown.current = moment;
    // From what is on screen, even in the middle of a change.
    const from = drawn.current;
    const to = only(moment);
    const draw = (p: number) => {
      const next = { ...to };
      for (const m of MOMENTS) next[m] = from[m] + (to[m] - from[m]) * p;
      drawn.current = next;
      setMix(next);
    };
    let alive = true;
    const value = new Animated.Value(0);
    const id = value.addListener(({ value: p }) => { if (alive) draw(p); });
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((still) => {
      if (!alive) return;
      if (still) draw(1);
      else Animated.timing(value, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    });
    return () => { alive = false; value.removeListener(id); value.stopAnimation(); };
  }, [moment]);

  const inner = Math.max(0, width - size * 2);
  return (
    <View
      style={[styles.scene, { paddingTop: (HEIGHT - size) / 2 }]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={`${said(a)}. ${said(b)}.`}
    >
      {inner > 0 && (
        <Svg width={inner} height={HEIGHT} style={[styles.thread, { left: size }]}>
          {CENTER_ORDER.map((c, i) => {
            const known = a.voices[c] != null && b.voices[c] != null;
            const shared = known && a.voices[c] === b.voices[c];
            const open = moment === 'closer';
            return (
              <Path
                key={c}
                d={toPath(blend(mix, i - 1, inner))}
                fill="none"
                stroke={open && shared ? colors.accentLight : open && !known ? colors.textDim : colors.textSoft}
                strokeOpacity={open && shared ? 1 : 0.7}
                strokeWidth={open && shared ? 3 : 1.6}
                strokeDasharray={open && !known ? '2 6' : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}
        </Svg>
      )}
      <Disc person={a} side="left" size={size} />
      <Disc person={b} side="right" size={size} />
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { flexDirection: 'row', justifyContent: 'space-between' },
  thread: { position: 'absolute', top: 0 },
  person: { width: '46%' },
  disc: { alignItems: 'center', justifyContent: 'center' },
  discText: { fontFamily: fonts.serif, fontSize: 28, color: colors.white },
  discSmall: { fontSize: 20 },
  name: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 25, color: colors.text, marginTop: spacing.sm },
  type: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textMuted },
});
