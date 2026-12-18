// ═══════════════════════════════════════════════════════════════
//  TAB SCROLL VIEW — the ScrollView of the screens under the tabs.
//  The tab bar is Apple's floating glass bar: the content runs behind it,
//  so the end of each page needs room to scroll clear of it. The room is
//  the bottom safe area, which includes the bar inside a tab (and only the
//  home indicator on a screen opened above the tabs). At the top, a strip
//  keeps the content from showing through the clock and the battery.
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';

// The clock and the Dynamic Island end here; the safe area goes a little
// further on recent iPhones, where the page titles already start (56).
const STATUS_HEIGHT = 54;

export default function TabScrollView({
  contentContainerStyle, ...props
}: ScrollViewProps & { ref?: React.Ref<React.ComponentRef<typeof ScrollView>> }) {
  const { top, bottom } = useSafeAreaInsets();
  const { paddingBottom } = StyleSheet.flatten(contentContainerStyle) ?? {};
  const room = (typeof paddingBottom === 'number' ? paddingBottom : 0) + bottom;
  return (
    <>
      <ScrollView {...props} contentContainerStyle={[contentContainerStyle, { paddingBottom: room }]} />
      <View pointerEvents="none" style={[styles.statusStrip, { height: Math.min(top, STATUS_HEIGHT) }]} />
    </>
  );
}

const styles = StyleSheet.create({
  statusStrip: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: colors.bg },
});
