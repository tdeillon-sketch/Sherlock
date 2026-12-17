// ═══════════════════════════════════════════════════════════════
//  FIGURE — one of the small people of constants/rooms.ts, in one flat
//  colour. Alone (the windows of the house) or in a coloured disc, like the
//  discs of the nine types (Home once a window is open, Quiz).
//  Decorative: the text next to it says the same.
// ═══════════════════════════════════════════════════════════════

import React, { useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { colors } from '../constants/theme';

export default function Figure({ drawing, size, ink = colors.white, behind = 'none' }: {
  drawing: string; size: number; ink?: string;
  /** The colour it stands on, seen through its few openings. */
  behind?: string;
}) {
  const xml = useMemo(
    () => `<svg viewBox="0 0 100 100">${drawing.replaceAll('INK', ink).replaceAll('LIGHT', behind)}</svg>`,
    [drawing, ink, behind],
  );
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SvgXml xml={xml} width={size} height={size} />
    </View>
  );
}

export function FigureDisc({ drawing, size, color, style }: {
  drawing: string; size: number; color: string; style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.disc, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }, style]}>
      <Figure drawing={drawing} size={size * 0.74} behind={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  // It stands on the edge of the disc, cut by it.
  disc: { alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
});
