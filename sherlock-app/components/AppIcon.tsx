// ═══════════════════════════════════════════════════════════════
//  APP ICONS — one family for the whole app: fine light lines, with what
//  matters filled in colour. The four parts keep the shape of their tab.
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { View, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '../constants/theme';
import { typeColor } from '../constants/data';

export type AppIconName =
  | 'self'      // you: one person, in a circle like a mirror
  | 'child'     // a grown-up and a child, the child in colour
  | 'close'     // two people and a heart
  | 'answers'   // they answer: a person who speaks
  | 'observe'   // you describe them: an eye
  // The parts of the app
  | 'quiz' | 'profiles' | 'duo' | 'game' | 'map'
  // Home
  | 'account' | 'mail'
  // Duo: it's stuck, repair (a bandage); 'close' is get closer
  | 'care' | 'mend'
  // Parts of a profile: recognize (also Explore in the Duo), understand, support, go further
  | 'search' | 'idea' | 'sprout' | 'spark'
  // Testez-vous: training, casebook
  | 'training' | 'casebook';

const TINT: Record<AppIconName, string> = {
  self: colors.accent,
  child: typeColor(5),
  close: typeColor(4),
  answers: typeColor(3),
  observe: typeColor(9),
  quiz: colors.accent,
  profiles: typeColor(5),
  duo: typeColor(4),
  game: typeColor(3),
  map: typeColor(9),
  account: 'none',
  mail: 'none',
  spark: colors.accent,
  care: colors.accent,
  sprout: typeColor(9),
  idea: typeColor(3),
  search: typeColor(5),
  mend: typeColor(3),
  training: colors.accentDeep,
  casebook: typeColor(3),
};

export default function AppIcon({ name, size = 24, line = colors.text, tint }: {
  name: AppIconName; size?: number; line?: string;
  /** Instead of the icon's own colour. */
  tint?: string;
}) {
  const fill = tint ?? TINT[name];
  return (
    <Svg
      width={size} height={size} viewBox="0 0 24 24"
      // Finer when drawn large, so the line stays light
      fill="none" stroke={line} strokeWidth={size > 48 ? 1 : 1.5} strokeLinecap="round" strokeLinejoin="round"
    >
      {name === 'self' && (
        <>
          <Circle cx={12} cy={12} r={9.5} />
          <Circle cx={12} cy={9.6} r={3.1} fill={fill} />
          <Path d="M5.9 19.2a6.3 6.3 0 0 1 12.2 0A9.5 9.5 0 0 1 5.9 19.2z" fill={fill} />
        </>
      )}
      {name === 'child' && (
        <>
          <Circle cx={8.2} cy={6.2} r={3.4} />
          <Path d="M2 20.5v-2.3a6.2 6.2 0 0 1 9.6-5.2" />
          <Circle cx={16.6} cy={11.8} r={2.6} fill={fill} />
          <Path d="M11.8 20.5v-.4a4.8 4.8 0 0 1 9.6 0v.4z" fill={fill} />
        </>
      )}
      {name === 'close' && (
        <>
          <Circle cx={6.6} cy={11.4} r={2.7} />
          <Path d="M1.6 20.5v-.3a5 5 0 0 1 10 0v.3z" />
          <Circle cx={17.4} cy={11.4} r={2.7} fill={fill} />
          <Path d="M12.4 20.5v-.3a5 5 0 0 1 10 0v.3z" fill={fill} />
          <Path d="M12 7.6C10.2 6.3 9.3 5.3 9.3 4.2a1.45 1.45 0 0 1 2.7-.75 1.45 1.45 0 0 1 2.7.75c0 1.1-.9 2.1-2.7 3.4z" fill={line} strokeWidth={0.8} />
        </>
      )}
      {name === 'answers' && (
        <>
          <Circle cx={7.6} cy={11} r={3} fill={fill} />
          <Path d="M1.8 20.5v-.2a5.8 5.8 0 0 1 11.6 0v.2z" fill={fill} />
          <Path d="M14.2 3h6a2 2 0 0 1 2 2v3.4a2 2 0 0 1-2 2h-2.6L14.8 13v-2.6h-.6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
          <Path d="M15.2 6.7h4" />
        </>
      )}
      {name === 'observe' && (
        <>
          <Path d="M1.8 12S5.6 5.2 12 5.2 22.2 12 22.2 12 18.4 18.8 12 18.8 1.8 12 1.8 12z" />
          <Circle cx={12} cy={12} r={3.4} fill={fill} />
        </>
      )}
      {name === 'quiz' && (
        <>
          <Circle cx={12} cy={12} r={9.5} />
          <Circle cx={12} cy={12} r={6.6} fill={fill} strokeWidth={0} />
          <Path d="M12 6.6V12l3.4 2.2" />
        </>
      )}
      {name === 'profiles' && (
        <>
          <Circle cx={16.6} cy={8.6} r={2.9} />
          <Path d="M16 14.2a5.4 5.4 0 0 1 6.2 5.3v.5h-4.4" />
          <Circle cx={8.4} cy={7.6} r={3.5} fill={fill} />
          <Path d="M1.8 20v-.4a6.6 6.6 0 0 1 13.2 0v.4z" fill={fill} />
        </>
      )}
      {name === 'duo' && (
        <>
          <Path d="M12 6.9a6.6 6.6 0 0 1 0 10.2 6.6 6.6 0 0 1 0-10.2z" fill={fill} strokeWidth={0} />
          <Circle cx={8.2} cy={12} r={6.4} />
          <Circle cx={15.8} cy={12} r={6.4} />
        </>
      )}
      {name === 'game' && (
        <>
          <Path d="M6.8 5.2H3.2v1.6a4 4 0 0 0 4 4M17.2 5.2h3.6v1.6a4 4 0 0 1-4 4" />
          <Path d="M6.8 2.8h10.4v6.4a5.2 5.2 0 0 1-10.4 0z" fill={fill} />
          <Path d="M12 14.4v3.8M7.6 21.2h8.8M8.8 21.2a3.2 3.2 0 0 1 6.4 0" />
        </>
      )}
      {name === 'map' && (
        <>
          <Path d="M8.7 7.2 10.8 14.6M15.3 7.2 13.2 14.6M9.6 5.4h4.8" />
          <Circle cx={6.6} cy={5.4} r={3} />
          <Circle cx={17.4} cy={5.4} r={3} />
          <Circle cx={12} cy={18} r={3.6} fill={fill} />
        </>
      )}
      {name === 'account' && (
        <>
          <Circle cx={12} cy={8} r={4} />
          <Path d="M4.2 20.4a7.8 7.8 0 0 1 15.6 0" />
        </>
      )}
      {name === 'mail' && (
        <>
          <Path d="M4.4 5h15.2A1.9 1.9 0 0 1 21.5 6.9v10.2a1.9 1.9 0 0 1-1.9 1.9H4.4a1.9 1.9 0 0 1-1.9-1.9V6.9A1.9 1.9 0 0 1 4.4 5z" />
          <Path d="M3 6.4l9 6.6 9-6.6" />
        </>
      )}
      {name === 'spark' && (
        <>
          <Path d="M10 4.4l2 5.6 5.6 2-5.6 2-2 5.6-2-5.6-5.6-2 5.6-2z" fill={fill} />
          <Path d="M18.6 3v4.4M16.4 5.2h4.4" />
        </>
      )}
      {name === 'care' && (
        <>
          <Path d="M10.6 4.2a1.6 1.6 0 0 1 2.8 0l7.8 13.9a1.6 1.6 0 0 1-1.4 2.4H4.2a1.6 1.6 0 0 1-1.4-2.4z" fill={fill} />
          <Path d="M12 9.4v4.8M12 17.2v.1" />
        </>
      )}
      {name === 'sprout' && (
        <>
          <Path d="M12 21v-9.4" />
          <Path d="M12 14.6c-4.8 0-7.6-2.4-7.6-7 4.8 0 7.6 2.4 7.6 7z" fill={fill} />
          <Path d="M12 11.4c0-4.6 2.8-7 7.6-7 0 4.6-2.8 7-7.6 7z" fill={fill} />
          <Path d="M7.4 21h9.2" />
        </>
      )}
      {name === 'idea' && (
        <>
          <Path d="M9.2 16.6c0-2.2-3-3.2-3-7a5.8 5.8 0 0 1 11.6 0c0 3.8-3 4.8-3 7z" fill={fill} />
          <Path d="M9.6 19.4h4.8M10.8 22h2.4" />
        </>
      )}
      {name === 'search' && (
        <>
          <Circle cx={10.4} cy={10.4} r={7} fill={fill} />
          <Path d="M15.6 15.6l5.6 5.6" />
        </>
      )}
      {name === 'mend' && (
        <>
          <Path d="M6.85 10.85l4-4 6.3 6.3-4 4z" fill={fill} />
          <Path d="M4.05 13.65l9.6-9.6a4.45 4.45 0 0 1 6.3 6.3l-9.6 9.6a4.45 4.45 0 0 1-6.3-6.3z" />
          <Path d="M10.9 11.9h.1M13 12h.1M12 10h.1M12 13.9h.1" />
        </>
      )}
      {name === 'training' && (
        <>
          <Path d="M6.2 10.8v5.4c0 1.6 2.6 2.9 5.8 2.9s5.8-1.3 5.8-2.9v-5.4" fill={fill} />
          <Path d="M12 4.6l10 4.6-10 4.6L2 9.2z" fill={fill} />
          <Path d="M22 9.2v5.6" />
        </>
      )}
      {name === 'casebook' && (
        <>
          <Path d="M7 2.8h10.6a1.9 1.9 0 0 1 1.9 1.9v14.6a1.9 1.9 0 0 1-1.9 1.9H7a2 2 0 0 1-2-2V4.8a2 2 0 0 1 2-2z" fill={fill} />
          <Path d="M8.6 2.8v18.4M12 7.4h4M12 10.8h4" />
        </>
      )}
    </Svg>
  );
}

/** The icon on a round tinted ground. */
export function IconDisc({ name, size, tint = TINT[name], style }: {
  name: AppIconName; size: number; tint?: string; style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[styles.disc, { width: size, height: size, borderRadius: size / 2, backgroundColor: tint + '33' }, style]}
    >
      <AppIcon name={name} size={size * 0.64} tint={tint} />
    </View>
  );
}

const styles = StyleSheet.create({
  disc: { alignItems: 'center', justifyContent: 'center' },
});
