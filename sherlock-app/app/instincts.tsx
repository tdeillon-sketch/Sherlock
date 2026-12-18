// ═══════════════════════════════════════════════════════════════
//  INSTINCTS — the three instincts, and what each one becomes with each
//  of the nine types (27 sheets). Opened from a result or a person (their
//  type and instinct are selected), or from the profiles to browse. Stacked
//  over the tabs, so that "back" returns to where it was opened.
//  Params: type (1..9), instinct (preservation | social | bond).
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { colors, fonts, spacing, radius } from '../constants/theme';
import { TYPES as TYPES_V3, type EnneaType } from '../constants/quiz_v3';
import { INSTINCTS, type Instinct } from '../constants/deepen';
import { instinctSheet, subtypeSheet } from '../constants/instincts';
import { withLevelGate } from '../components/LockedFeature';
import { SheetTopBar, SheetBlock, TypeDot } from '../components/SheetParts';
import { useT, getTypeText } from '../i18n';

export default withLevelGate('profiles', InstinctsScreen, { showBack: true });

const ALL_TYPES: EnneaType[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

function InstinctsScreen() {
  const params = useLocalSearchParams<{ type?: string; instinct?: string }>();
  const { t, locale } = useT();
  const [instinct, setInstinct] = useState<Instinct>(
    INSTINCTS.includes(params.instinct as Instinct) ? (params.instinct as Instinct) : 'preservation',
  );
  const asked = Number(params.type) as EnneaType;
  const [type, setType] = useState<EnneaType>(ALL_TYPES.includes(asked) ? asked : 1);

  const general = instinctSheet(instinct, locale);
  const sub = subtypeSheet(type, instinct, locale);
  const typeName = (n: EnneaType) => getTypeText(TYPES_V3[n], 'name', locale);

  // From a result or a person, their own sheet comes first.
  const ownSheet = ALL_TYPES.includes(asked);
  const inGeneral = (
    <>
      {ownSheet && (
        <Text style={styles.sectionTitle} accessibilityRole="header">{t('deepen.instinct.inGeneral')}</Text>
      )}
      <Text style={styles.lead}>{general.short}</Text>
      <Text style={styles.body}>{general.portrait}</Text>
      <SheetBlock label={t('deepen.strength')} text={general.strength} />
      <SheetBlock label={t('deepen.watch')} text={general.watch} />
    </>
  );
  const withType = (
    <>
      <Text style={styles.sectionTitle} accessibilityRole="header">{t('deepen.instinct.withType')}</Text>
      <View style={styles.dots}>
        {ALL_TYPES.map((n) => (
          <TypeDot
            key={n} type={n} selected={n === type}
            label={`${t('result.type')} ${n}, ${typeName(n)}`}
            onPress={() => setType(n)}
          />
        ))}
      </View>
      <Text style={styles.kicker}>
        {t('result.type')} {type} · {typeName(type)} · {general.name}
      </Text>
      <Text style={styles.name}>{sub.name}</Text>
      <Text style={styles.lead}>{sub.short}</Text>
      <Text style={styles.body}>{sub.portrait}</Text>
      <SheetBlock label={t('deepen.key')} text={sub.key} accent />
    </>
  );

  return (
    <View style={styles.container}>
      <SheetTopBar title={t('deepen.instinct.title')} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{t('deepen.instinct.intro')}</Text>

        <View style={styles.pills}>
          {INSTINCTS.map((k) => {
            const on = k === instinct;
            return (
              <Pressable
                key={k}
                onPress={() => setInstinct(k)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                style={[styles.pill, on && styles.pillOn]}
              >
                <Text style={[styles.pillText, on && styles.pillTextOn]} numberOfLines={1} adjustsFontSizeToFit>
                  {instinctSheet(k, locale).name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {ownSheet ? <>{withType}{inGeneral}</> : <>{inGeneral}{withType}</>}
        <Text style={styles.caveat}>{t('deepen.caveat')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl * 2, gap: spacing.md },
  intro: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22, color: colors.textSoft },
  pills: { flexDirection: 'row', gap: spacing.sm },
  pill: {
    flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6,
    borderRadius: radius.full, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface,
  },
  pillOn: { backgroundColor: colors.accentStrong, borderColor: colors.accentStrong },
  pillText: { fontFamily: fonts.sans, fontSize: 13.5, fontWeight: '600', color: colors.textSoft },
  pillTextOn: { color: colors.white },
  lead: { fontFamily: fonts.serifItalic, fontSize: 17, lineHeight: 25, color: colors.text },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 24, color: colors.textSoft },
  sectionTitle: { fontFamily: fonts.serif, fontSize: 21, color: colors.accentText, marginTop: spacing.lg },
  // Five then four, at any phone width.
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, maxWidth: 290 },
  kicker: {
    fontFamily: fonts.sans, fontSize: 11, fontWeight: '700', letterSpacing: 1,
    textTransform: 'uppercase', color: colors.accentText, marginTop: spacing.sm,
  },
  name: { fontFamily: fonts.serif, fontSize: 24, lineHeight: 31, color: colors.text, marginTop: -spacing.sm },
  caveat: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 19, color: colors.textMuted },
});
