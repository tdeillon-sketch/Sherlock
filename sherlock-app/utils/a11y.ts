// ═══════════════════════════════════════════════════════════════
//  A11Y — where VoiceOver goes when a screen changes in place (no
//  navigation, so iOS says nothing by itself).
// ═══════════════════════════════════════════════════════════════

import { useEffect, useRef } from 'react';
import { AccessibilityInfo, type Text, type View } from 'react-native';

type Spot = React.ComponentRef<typeof View> | React.ComponentRef<typeof Text>;

/** Moves VoiceOver there. The view must be visible: at opacity 0 it is ignored. */
export function focusOn(spot: Spot | null) {
  if (spot) AccessibilityInfo.sendAccessibilityEvent(spot, 'focus');
}

/** Said after what the focus reads, once the screen has changed. */
export function sayAfter(text: string) {
  setTimeout(() => AccessibilityInfo.announceForAccessibilityWithOptions(text, { queue: true }), 500);
}

/** A button label without its drawn arrow, which would be read aloud. */
export const noArrow = (label: string) => label.replace(/\s*→\s*$/, '');

/** The ref of what is read first when a screen appears. */
export function useFirstFocus<T extends Spot>(on = true) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!on) return;
    const id = setTimeout(() => focusOn(ref.current), 300);
    return () => clearTimeout(id);
  }, []);
  return ref;
}
