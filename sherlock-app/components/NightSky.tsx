// The sky behind the house: a few stars, and the rain when it is raining.
// Decorative: hidden from screen readers, still when motion is reduced.

import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Line } from 'react-native-svg';
import { colors } from '../constants/theme';

const STARS: [x: number, y: number, r: number][] = [
  [6, 14, 1.1], [17, 34, 0.8], [29, 9, 1.3], [41, 25, 0.8], [53, 12, 0.9], [66, 31, 1.2], [76, 8, 0.8], [88, 22, 1.1],
  [95, 44, 0.8], [11, 55, 1], [35, 48, 0.7], [58, 52, 0.9], [82, 58, 1], [3, 78, 0.8], [47, 70, 0.8], [97, 74, 1.1],
];
const TILE = 240;
const DROPS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 61) % 100, y: (i * 97) % TILE, l: 9 + (i % 4) * 4 }));

export default function NightSky({ height, rain }: { height: number; rain: boolean }) {
  const [fall] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!rain) return;
    let loop: Animated.CompositeAnimation | null = null;
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((still) => {
      if (!alive || still) return;
      fall.setValue(0);
      loop = Animated.loop(Animated.timing(fall, { toValue: 1, duration: 900, easing: Easing.linear, useNativeDriver: true }));
      loop.start();
    });
    return () => { alive = false; loop?.stop(); };
  }, [rain]);
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.sky, { height }]}>
      <LinearGradient colors={[colors.bg, '#081722', colors.bg]} style={StyleSheet.absoluteFill} />
      {rain ? (
        <Animated.View style={[styles.rain, { height: height + TILE, transform: [{ translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [0, TILE] }) }] }]}>
          <Svg width="100%" height="100%">
            {Array.from({ length: Math.ceil(height / TILE) + 1 }, (_, k) => DROPS.map((d, i) => (
              <Line key={`${k}-${i}`} x1={`${d.x}%`} y1={k * TILE + d.y} x2={`${d.x - 0.7}%`} y2={k * TILE + d.y + d.l} stroke="#9cc3dc" strokeOpacity={0.22} strokeWidth={1.3} strokeLinecap="round" />
            )))}
          </Svg>
        </Animated.View>
      ) : (
        <Svg width="100%" height={380}>
          {STARS.map(([x, y, r], i) => <Circle key={i} cx={`${x}%`} cy={y * 3.8} r={r} fill={colors.white} fillOpacity={0.55} />)}
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sky: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  rain: { position: 'absolute', top: -TILE, left: 0, right: 0 },
});
