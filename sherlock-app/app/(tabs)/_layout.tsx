import { View, type ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { HomeIcon, QuizIcon, ProfilesIcon, GameIcon, DuoIcon } from '../../components/TabIcons';
import { colors, fonts } from '../../constants/theme';
import { useT } from '../../i18n';
import { useLevel, isUnlocked, type Feature } from '../../constants/levels';
import { lockedA11y } from '../../components/LockedFeature';

// Wraps a tab icon so the active tab gets a horizontal orange accent bar
// flush with the TOP edge of the tab bar (not floating above the icon).
// Pairs with the orange tint color below to make active vs inactive
// instantly readable on the dark nav background.
function TabIcon({
  Icon,
  color,
  size,
  focused,
}: {
  Icon: React.ComponentType<{ color: ColorValue; size: number }>;
  color: ColorValue;
  size: number;
  focused: boolean;
}) {
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        height: size + 12,
        width: '100%',
      }}
    >
      {/* Accent bar flush with the top of the tab bar.
          Relies on tabBarStyle.paddingTop === 0 so `top: 0` truly hits the edge. */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          height: 3,
          width: 40,
          borderBottomLeftRadius: 2,
          borderBottomRightRadius: 2,
          backgroundColor: focused ? colors.accent : 'transparent',
        }}
      />
      <Icon color={color} size={size} />
    </View>
  );
}

const LABEL_STYLE = { fontSize: 11, fontFamily: fonts.sans };

export default function TabLayout() {
  const { t } = useT();
  // Levels: a part that is not open yet keeps its tab, greyed out; it opens
  // on a screen that says which test opens it (components/LockedFeature).
  // Tabs are ordered by level, left to right.
  const level = useLevel();
  // (Tint colours apply to the whole bar, so a locked tab is greyed through
  // its own label style and icon colour.)
  const greyedUnless = (feature: Feature, title: string) => (isUnlocked(feature, level) ? {} : {
    tabBarLabelStyle: [LABEL_STYLE, { color: colors.textDim }],
    tabBarAccessibilityLabel: lockedA11y(t, title, feature),
  });
  const iconColor = (feature: Feature, color: ColorValue) => (isUnlocked(feature, level) ? color : colors.textDim);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // Readable on the dark bar: active 6.2:1, inactive 5.5:1 (WCAG AA).
        tabBarActiveTintColor: colors.accentLight,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: {
          backgroundColor: colors.bgNav,
          borderTopColor: colors.tealLine,
          borderTopWidth: 0.5,
          height: 72,
          paddingBottom: 12,
          // paddingTop: 0 so the accent bar can sit flush with the top edge.
          paddingTop: 0,
        },
        tabBarLabelStyle: LABEL_STYLE,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon Icon={HomeIcon} color={color} size={size} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="quiz"
        options={{
          title: t('tabs.quiz'),
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon Icon={QuizIcon} color={color} size={size} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profiles"
        options={{
          ...greyedUnless('profiles', t('tabs.profiles')),
          title: t('tabs.profiles'),
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon Icon={ProfilesIcon} color={iconColor('profiles', color)} size={size} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="duo"
        options={{
          ...greyedUnless('duo', t('tabs.duo')),
          title: t('tabs.duo'),
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon Icon={DuoIcon} color={iconColor('duo', color)} size={size} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="celebrities"
        options={{
          ...greyedUnless('game', t('tabs.celebrities')),
          title: t('tabs.celebrities'),
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon Icon={GameIcon} color={iconColor('game', color)} size={size} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
