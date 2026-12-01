// ═══════════════════════════════════════════════════════════════
//  GAME CASE LINK — "S'entraîner à les distinguer": opens the game's
//  "faux amis" case that opposes two look-alike types (result screen and
//  profile page). Greyed until the game opens (constants/levels.ts); it
//  then opens on the screen that says which test opens it.
// ═══════════════════════════════════════════════════════════════

import React from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { colors, fonts } from '../constants/theme';
import { useT } from '../i18n';
import { useUnlocked } from '../constants/levels';
import { hapticLight } from '../utils/haptics';
import { LockedSuffix, lockedA11y } from './LockedFeature';

export default function GameCaseLink({ caseId, a, b }: { caseId: string; a: number; b: number }) {
  const { t } = useT();
  const open = useUnlocked('game');
  const label = t('profileExtras.lookalikeCaseA11y', { a, b });
  return (
    <Pressable
      onPress={() => {
        hapticLight();
        router.push(open
          ? { pathname: '/(tabs)/celebrities', params: { case: caseId } } as never
          : '/(tabs)/celebrities' as never);
      }}
      accessibilityRole="link"
      accessibilityLabel={open ? label : lockedA11y(t, label, 'game')}
      style={({ pressed }) => [styles.link, pressed && { opacity: 0.6 }]}
    >
      <Text style={[styles.text, !open && styles.textLocked]}>
        {t('profileExtras.lookalike.caseLink')}
        {open ? '  →' : <LockedSuffix feature="game" />}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  text: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.accentText },
  textLocked: { color: colors.textDim },
});
