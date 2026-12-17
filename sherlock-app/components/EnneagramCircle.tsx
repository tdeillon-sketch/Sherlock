// ═══════════════════════════════════════════════════════════════
//  ENNEAGRAM CIRCLE — the nine types at their place on the circle, with
//  its inner lines. Three uses:
//   - Profils: touch a type to choose it (names shown, its two lines lit);
//   - Quiz, first screen: a small emblem, nothing to touch.
//   - a profile: the two arrows of one type, safe and under pressure.
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { colors, fonts } from '../constants/theme';
import { typeColor } from '../constants/data';
import { shortTypeName } from '../constants/typeNames';
import { useT } from '../i18n';
import { hapticSelection } from '../utils/haptics';

const TYPES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
// The triangle 3-6-9 and the six-point figure 1-4-2-8-5-7.
const LINES: [number, number][] = [[9, 3], [3, 6], [6, 9], [1, 4], [4, 2], [2, 8], [8, 5], [5, 7], [7, 1]];
const LABEL_W = 92;
const LABEL_H = 16;

/** 9 at the top, then 1 to 8 clockwise. */
function place(type: number, center: number, r: number): { x: number; y: number } {
  const a = ((type % 9) * 40 - 90) * (Math.PI / 180);
  return { x: center + r * Math.cos(a), y: center + r * Math.sin(a) };
}

function Figure({ size, r, selected }: { size: number; r: number; selected?: number }) {
  const c = size / 2;
  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
      <Circle cx={c} cy={c} r={r} stroke={colors.subtle25} strokeWidth={1} fill="none" />
      {LINES.map(([a, b]) => {
        const p = place(a, c, r);
        const q = place(b, c, r);
        const lit = selected === a || selected === b;
        return (
          <Line
            key={`${a}-${b}`}
            x1={p.x} y1={p.y} x2={q.x} y2={q.y}
            stroke={lit && selected ? typeColor(selected) : colors.subtle12}
            strokeWidth={lit ? 2.5 : 1}
          />
        );
      })}
    </Svg>
  );
}

/** The emblem: decorative. */
export function EnneagramEmblem({ size }: { size: number }) {
  const dot = size * 0.15;
  const r = (size - dot) / 2;
  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Figure size={size} r={r} />
      {TYPES.map((n) => {
        const { x, y } = place(n, size / 2, r);
        return (
          <View
            key={n}
            style={{
              position: 'absolute', left: x - dot / 2, top: y - dot / 2,
              width: dot, height: dot, borderRadius: dot / 2, backgroundColor: typeColor(n),
            }}
          />
        );
      })}
    </View>
  );
}

/** One type and where it goes: one arrow when safe, one under pressure.
 *  Decorative: the two texts next to it say the same. */
export function TypeArrows({ size, type, safe, stress, safeColor, stressColor }: {
  size: number; type: number; safe: number; stress: number; safeColor: string; stressColor: string;
}) {
  const dot = 34;
  const small = 10;
  const c = size / 2;
  const r = (size - dot) / 2;
  const from = place(type, c, r);
  const arrow = (to: number, color: string) => {
    const p = place(to, c, r);
    const d = Math.hypot(p.x - from.x, p.y - from.y);
    const ux = (p.x - from.x) / d;
    const uy = (p.y - from.y) / d;
    const gap = dot / 2 + 4;
    const tip = { x: p.x - ux * gap, y: p.y - uy * gap };
    const base = { x: tip.x - ux * 9, y: tip.y - uy * 9 };
    return (
      <React.Fragment key={to}>
        <Line x1={from.x + ux * gap} y1={from.y + uy * gap} x2={base.x} y2={base.y} stroke={color} strokeWidth={2.5} strokeLinecap="round" />
        <Path d={`M${tip.x} ${tip.y}L${base.x - uy * 5.5} ${base.y + ux * 5.5}L${base.x + uy * 5.5} ${base.y - ux * 5.5}Z`} fill={color} />
      </React.Fragment>
    );
  };
  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={c} cy={c} r={r} stroke={colors.subtle25} strokeWidth={1} fill="none" />
        {arrow(safe, safeColor)}
        {arrow(stress, stressColor)}
      </Svg>
      {TYPES.map((n) => {
        const { x, y } = place(n, c, r);
        const lit = n === type || n === safe || n === stress;
        const w = lit ? dot : small;
        return (
          <View
            key={n}
            style={[
              styles.dot,
              { position: 'absolute', left: x - w / 2, top: y - w / 2, width: w, height: w, borderRadius: w / 2 },
              n === type ? { backgroundColor: typeColor(n), borderColor: typeColor(n) }
                : n === safe ? { borderColor: safeColor }
                : n === stress ? { borderColor: stressColor }
                : { borderWidth: 0, backgroundColor: colors.subtle25 },
            ]}
          >
            {lit && <Text style={[styles.arrowNum, n === type && { color: colors.white }]} allowFontScaling={false}>{n}</Text>}
          </View>
        );
      })}
    </View>
  );
}

export default function EnneagramCircle({ size, selected, onSelect }: {
  size: number; selected: number; onSelect: (type: number) => void;
}) {
  const { t, locale } = useT();
  const dot = 46;
  const r = (size - LABEL_W) / 2;
  return (
    <View style={{ width: size, height: size }}>
      <Figure size={size} r={r} selected={selected} />
      {TYPES.map((n) => {
        const { x, y } = place(n, size / 2, r);
        const on = n === selected;
        return (
          <Pressable
            key={n}
            onPress={() => { if (!on) { hapticSelection(); onSelect(n); } }}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${t('result.type')} ${n}, ${shortTypeName(n, locale)}`}
            style={({ pressed }) => [
              styles.node,
              { left: x - LABEL_W / 2, top: y - dot / 2, height: dot + LABEL_H },
              pressed && { opacity: 0.7 },
            ]}
          >
            <View
              style={[
                styles.dot,
                { width: dot, height: dot, borderRadius: dot / 2, borderColor: typeColor(n) },
                on && { backgroundColor: typeColor(n), transform: [{ scale: 1.14 }] },
              ]}
            >
              <Text style={[styles.num, on && { color: colors.white }]} maxFontSizeMultiplier={1.2}>{n}</Text>
            </View>
            <Text style={[styles.label, on && styles.labelOn]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2}>{shortTypeName(n, locale)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  node: { position: 'absolute', width: LABEL_W, alignItems: 'center' },
  dot: {
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.surface, borderWidth: 2,
  },
  arrowNum: { fontFamily: fonts.serif, fontSize: 15, color: colors.text },
  num: { fontFamily: fonts.serif, fontSize: 19, color: colors.textSoft },
  label: {
    fontFamily: fonts.sans, fontSize: 11, lineHeight: LABEL_H, color: colors.textSoft, marginTop: 3,
    // Hides the lines it sits on.
    backgroundColor: colors.bg, borderRadius: 4, paddingHorizontal: 4, overflow: 'hidden',
  },
  labelOn: { color: colors.white, fontWeight: '700' },
});
