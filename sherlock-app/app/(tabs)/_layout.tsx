import type { ImageSourcePropType } from 'react-native';
import { NativeTabs, type NativeTabsTriggerIconProps } from 'expo-router/native-tabs';
import { colors } from '../../constants/theme';
import { useT } from '../../i18n';
import { useLevel, isUnlocked, type Feature } from '../../constants/levels';
import { lockedA11y } from '../../components/LockedFeature';

// Apple's own tab bar: Liquid Glass on iOS 26 and later, the classic bar
// before. It floats over the content, so the screens under it scroll with
// components/TabScrollView, which leaves room for it at the end.
interface Tab {
  name: string;
  label: string;                // i18n key
  icon: NativeTabsTriggerIconProps;
  /** Opens at a level; until then, its greyed icon. */
  locked?: { feature: Feature; icon: ImageSourcePropType };
}

// Ordered by level, left to right.
const TABS: Tab[] = [
  { name: 'index', label: 'tabs.home', icon: { sf: { default: 'house', selected: 'house.fill' }, md: 'home' } },
  { name: 'quiz', label: 'tabs.quiz', icon: { sf: { default: 'clock', selected: 'clock.fill' }, md: 'schedule' } },
  { name: 'profiles', label: 'tabs.profiles', icon: { sf: { default: 'person.2', selected: 'person.2.fill' }, md: 'group' }, locked: { feature: 'profiles', icon: require('../../assets/tabs/profiles-locked.png') } },
  { name: 'duo', label: 'tabs.duo', icon: { sf: { default: 'circlebadge.2', selected: 'circlebadge.2.fill' }, md: 'join' }, locked: { feature: 'duo', icon: require('../../assets/tabs/duo-locked.png') } },
  { name: 'celebrities', label: 'tabs.celebrities', icon: { sf: { default: 'trophy', selected: 'trophy.fill' }, md: 'trophy' }, locked: { feature: 'game', icon: require('../../assets/tabs/game-locked.png') } },
];

export default function TabLayout() {
  const { t } = useT();
  const level = useLevel();
  return (
    <NativeTabs
      tintColor={colors.accentLight}
      // No iconColor / labelStyle: iOS 26 gives unselected tabs its own tint.
      // Before iOS 26 only: the classic bar, never see-through.
      backgroundColor={colors.bgNav}
      disableTransparentOnScrollEdge
      // The app is dark whatever the phone's setting: so is the glass.
      unstable_nativeProps={{ colorScheme: 'dark' }}
    >
      {TABS.map(({ name, label, icon, locked }) => {
        // A part that is not open yet keeps its tab, greyed out; it opens on
        // a screen that says which test opens it (components/LockedFeature).
        // The glass gives every unselected tab its own tint and ignores ours:
        // only an image drawn in its original colours stays grey.
        const closed = locked && !isUnlocked(locked.feature, level) ? locked : undefined;
        return (
          <NativeTabs.Trigger
            key={name}
            name={name}
            // The screens handle their own insets (see TabScrollView).
            disableAutomaticContentInsets
            accessibilityLabel={closed && lockedA11y(t, t(label), closed.feature)}
          >
            {closed
              ? <NativeTabs.Trigger.Icon src={closed.icon} renderingMode="original" />
              : <NativeTabs.Trigger.Icon {...icon} />}
            <NativeTabs.Trigger.Label>{t(label)}</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
        );
      })}
    </NativeTabs>
  );
}
