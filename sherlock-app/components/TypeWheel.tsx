// ═══════════════════════════════════════════════════════════════
//  TYPE WHEEL — one of the two wheels of the Duo screen. The nine types
//  turn under the thumb, without end, and stop on one of them.
//  A plain ScrollView that snaps: the list is repeated LOOPS times and put
//  back on the middle copy each time it stops, so it never reaches an end.
//  Screen readers get one "adjustable" control instead of the list.
// ═══════════════════════════════════════════════════════════════

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, Pressable, Animated, Platform, StyleSheet,
  type NativeScrollEvent, type NativeSyntheticEvent, type ScrollView,
} from 'react-native';
import { colors, fonts, spacing } from '../constants/theme';
import { typeColor } from '../constants/data';
import { shortTypeName } from '../constants/typeNames';
import { useT } from '../i18n';
import { hapticSelection } from '../utils/haptics';

export const WHEEL_ROW = 50;
export const WHEEL_HEIGHT = 216;        // two turned rows above and below the chosen one
const LOOPS = 9;                        // room for several flicks in a row
const MIDDLE = Math.floor(LOOPS / 2) * 9;

const typeAt = (index: number) => (((index % 9) + 9) % 9) + 1;

export default function TypeWheel({ value, turn, onChange, onTouch, side, label }: {
  value: number;
  /** Changes each time a pair is asked for from outside the wheel. */
  turn: number;
  onChange: (type: number) => void;
  /** The wheel is being turned by hand (before any new type is chosen). */
  onTouch: () => void;
  /** Which side of the pair: the two discs face each other. */
  side: 'left' | 'right';
  label: string;
}) {
  const { t, locale } = useT();
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [start] = useState(() => (MIDDLE + value - 1) * WHEEL_ROW);
  const [y] = useState(() => new Animated.Value(start));
  const index = useRef(MIDDLE + value - 1);   // row in the middle right now
  const settled = useRef(value);              // last type given to onChange
  const held = useRef(false);                 // a finger is turning the wheel
  const aim = useRef<number | null>(null);    // row it was sent to from outside
  const lastTurn = useRef(turn);

  const goTo = (i: number, animated = true) => ref.current?.scrollTo({ y: i * WHEEL_ROW, animated });

  // Changed from outside (a saved pair, the swap, VoiceOver): turn to it the
  // short way. `turn` covers the case where the type asked for is the one the
  // wheel is already spinning away from.
  useEffect(() => {
    if (value === settled.current && turn === lastTurn.current) return;
    lastTurn.current = turn;
    settled.current = value;
    const step = ((value - typeAt(index.current) + 13) % 9) - 4;   // -4 … +4
    const row = index.current + step;
    aim.current = row >= 0 && row < LOOPS * 9 ? row : MIDDLE + value - 1;
    goTo(aim.current);
  }, [value, turn]);

  const onStop = (offset: number) => {
    if (held.current) return;        // caught again before it stopped
    const i = Math.round(offset / WHEEL_ROW);
    if (aim.current !== null && i !== aim.current) {
      // The spin it was in has ended, not the turn asked for: go there.
      goTo(aim.current, false);
      return;
    }
    aim.current = null;
    const type = typeAt(i);
    const home = MIDDLE + type - 1;
    index.current = home;
    // Back on the middle copy, and exactly on a row (leaving the tab in the
    // middle of a spin cuts it anywhere).
    if (Math.abs(offset - home * WHEEL_ROW) > 0.5) goTo(home, false);
    if (type !== settled.current) {
      settled.current = type;
      onChange(type);
    }
  };

  const onScroll = useMemo(() => Animated.event(
    [{ nativeEvent: { contentOffset: { y } } }],
    {
      useNativeDriver: true,
      listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const i = Math.round(e.nativeEvent.contentOffset.y / WHEEL_ROW);
        if (i === index.current) return;
        // A tick per type, but none when the wheel is put back on its copy.
        if (typeAt(i) !== typeAt(index.current)) hapticSelection();
        index.current = i;
      },
    },
  ), [y]);

  const rows = useMemo(() => Array.from({ length: LOOPS * 9 }, (_, i) => {
    const at = [-2, -1, 0, 1, 2].map((d) => (i + d) * WHEEL_ROW);
    const turn = <T extends number | string>(outputRange: T[]) =>
      y.interpolate({ inputRange: at, outputRange, extrapolate: 'clamp' });
    return {
      opacity: turn([0.3, 0.65, 1, 0.65, 0.3]),
      transform: [
        { perspective: 500 },
        // Turned rows close up, as on a real wheel.
        { translateY: turn([-20, -5, 0, 5, 20]) },
        { rotateX: turn(['-52deg', '-28deg', '0deg', '28deg', '52deg']) },
        { scale: turn([0.74, 0.86, 1, 0.86, 0.74]) },
      ],
    };
  }), [y]);

  return (
    <View
      style={styles.wheel}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: `${t('result.type')} ${value}, ${shortTypeName(value, locale)}` }}
      // iOS: an adjustable element swipes up and down without them, and would read their names aloud.
      accessibilityActions={Platform.OS === 'ios' ? undefined : [{ name: 'increment' }, { name: 'decrement' }]}
      // The value changes at once (it is what gets read); the wheel follows.
      onAccessibilityAction={(e) => onChange(typeAt(value - 1 + (e.nativeEvent.actionName === 'increment' ? 1 : -1)))}
    >
      <Animated.ScrollView
        ref={ref}
        contentOffset={{ x: 0, y: start }}
        contentContainerStyle={styles.content}
        snapToInterval={WHEEL_ROW}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        scrollsToTop={false}
        nestedScrollEnabled
        scrollEventThrottle={16}
        onScroll={onScroll}
        onScrollBeginDrag={() => { held.current = true; aim.current = null; onTouch(); }}
        onMomentumScrollEnd={(e) => onStop(e.nativeEvent.contentOffset.y)}
        onScrollEndDrag={(e) => {
          held.current = false;
          // Let go exactly on a row: there is no movement left to end.
          const { contentOffset, targetContentOffset } = e.nativeEvent;
          if (targetContentOffset && Math.abs(targetContentOffset.y - contentOffset.y) < 0.5) onStop(contentOffset.y);
        }}
      >
        {rows.map((turning, i) => {
          const type = typeAt(i);
          return (
            <Animated.View key={i} style={turning}>
              <Pressable onPress={() => { aim.current = null; onTouch(); goTo(i); }} style={[styles.row, side === 'right' && styles.rowRight]}>
                <Text
                  style={[styles.name, side === 'right' && styles.nameRight]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                  maxFontSizeMultiplier={1.4}
                >
                  {shortTypeName(type, locale)}
                </Text>
                <View style={[styles.disc, { backgroundColor: typeColor(type) }]}>
                  <Text style={styles.num} maxFontSizeMultiplier={1.3}>{type}</Text>
                </View>
              </Pressable>
            </Animated.View>
          );
        })}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wheel: { flex: 1, height: WHEEL_HEIGHT },
  content: { paddingVertical: (WHEEL_HEIGHT - WHEEL_ROW) / 2 },
  row: { height: WHEEL_ROW, flexDirection: 'row', alignItems: 'center', gap: 7, paddingLeft: spacing.sm },
  rowRight: { flexDirection: 'row-reverse', paddingLeft: 0, paddingRight: spacing.sm },
  name: { flex: 1, fontFamily: fonts.serif, fontSize: 14.5, color: colors.text, textAlign: 'right' },
  nameRight: { textAlign: 'left' },
  disc: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  num: { fontFamily: fonts.serif, fontSize: 19, color: colors.white },
});
