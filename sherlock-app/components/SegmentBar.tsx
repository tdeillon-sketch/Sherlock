// ═══════════════════════════════════════════════════════════════
//  SEGMENT BAR — replaces the radar at the top of the quiz.
//  One thin line cut into 9 segments (one per type, in its colour, no
//  legend). All equal at the start; as the answers come in, the most
//  likely types take more room.
// ═══════════════════════════════════════════════════════════════

import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { typeColor } from '../constants/data';

const TYPE_NUMS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
// A type grows towards (1 + GROWTH) times its starting width as evidence
// piles up: half-way at HALF points (one strong answer is 1.5 points, a
// leading type ends a full test around 5 to 10), so the bar moves a little
// with each answer instead of jumping at the first one.
const GROWTH = 5;
const HALF = 3;

function weights(scores: Record<number, number>): number[] {
  return TYPE_NUMS.map((n) => {
    const v = Math.max(0, Number(scores?.[n]) || 0);
    return 1 + GROWTH * (v / (v + HALF));
  });
}

export default function SegmentBar({ scores }: { scores: Record<number, number> }) {
  const target = weights(scores);
  const [anims] = useState(() => TYPE_NUMS.map(() => new Animated.Value(1)));
  // Only the segments whose width changes are animated (an answer moves 1 or
  // 2 types; these run on the JS thread, since flexGrow can't use the native
  // driver).
  const shown = useRef(TYPE_NUMS.map(() => 1));
  useEffect(() => {
    const moves = anims.flatMap((a, i) => {
      if (shown.current[i] === target[i]) return [];
      shown.current[i] = target[i];
      return [Animated.timing(a, { toValue: target[i], duration: 450, useNativeDriver: false })];
    });
    // Started one by one: a new run must not stop the others still moving.
    moves.forEach((m) => m.start());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target.join(',')]);

  return (
    <View style={styles.bar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {TYPE_NUMS.map((n, i) => (
        <Animated.View
          key={n}
          style={[styles.segment, { flexGrow: anims[i], backgroundColor: typeColor(n) }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', gap: 2, height: 8, width: '100%' },
  segment: { flexBasis: 0, borderRadius: 4 },
});
