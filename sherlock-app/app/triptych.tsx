// ═══════════════════════════════════════════════════════════════
//  TRIPTYCH — one type in each centre. Tap one type per row: the sheet of
//  that combination (27) follows. One of the three leads: it is the
//  dominant type of a result, or the one tapped when browsing.
//  Params: t ("5-1-4": the leading type first), or type (it leads).
//  Stacked over the tabs, so that "back" returns to where it was opened.
// ═══════════════════════════════════════════════════════════════

import React, { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { colors, fonts, spacing, radius } from '../constants/theme';
import { TYPES as TYPES_V3, type EnneaType } from '../constants/quiz_v3';
import { CENTER_TYPES, centerOf, readTriptych, triptychKey, type Center } from '../constants/deepen';
import { leadSentence, triptychSheet } from '../constants/triptychs';
import { withLevelGate } from '../components/LockedFeature';
import { SheetTopBar, SheetBlock, TypeDot } from '../components/SheetParts';
import { useT, getTypeText } from '../i18n';

export default withLevelGate('profiles', TriptychScreen, { showBack: true });

const CENTERS: Center[] = ['gut', 'heart', 'head'];

function TriptychScreen() {
  const params = useLocalSearchParams<{ t?: string; type?: string }>();
  const { t, locale } = useT();
  const raw = String(params.t ?? '').split('-').map(Number);
  const given = readTriptych(raw, raw[0]);
  // Browsing from a type's page: that type leads, with a neighbour per row.
  const asked = Number(params.type);
  const start = given ?? (Number.isInteger(asked) && asked >= 1 && asked <= 9
    ? [asked, ...CENTERS.filter((c) => c !== centerOf(asked)).map((c) => CENTER_TYPES[c][0])]
    : [8, 2, 5]);
  const [types, setTypes] = useState<number[]>(start);
  const [lead, setLead] = useState<number>(start[0]);

  const typeName = (n: number) => getTypeText(TYPES_V3[n as EnneaType], 'name', locale);
  const pick = (n: number) => {
    const c = centerOf(n);
    const replaced = types.find((x) => centerOf(x) === c);
    setTypes(types.map((x) => (x === replaced ? n : x)));
    if (lead === replaced) setLead(n);
  };
  const sheet = triptychSheet(triptychKey(types), locale);

  return (
    <View style={styles.container}>
      <SheetTopBar title={t('deepen.triptych.title')} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.intro}>{t('deepen.triptych.intro')}</Text>

        <View style={styles.grid}>
          {CENTERS.map((c) => (
            <View key={c} style={styles.row}>
              <Text style={styles.rowLabel}>{t(`deepen.triptych.${c}`)}</Text>
              {CENTER_TYPES[c].map((n) => (
                <TypeDot
                  key={n} type={n} selected={types.includes(n)}
                  label={`${t('result.type')} ${n}, ${typeName(n)}`}
                  onPress={() => pick(n)}
                />
              ))}
            </View>
          ))}
        </View>

        <Text style={styles.kicker}>{[lead, ...types.filter((x) => x !== lead)].join(' · ')}</Text>
        <Text style={styles.name}>{sheet.name}</Text>
        <Text style={styles.lead}>{sheet.short}</Text>
        <Text style={styles.body}>{sheet.portrait}</Text>
        <SheetBlock label={t('deepen.strength')} text={sheet.strength} />
        <SheetBlock label={t('deepen.watch')} text={sheet.watch} />

        <Text style={styles.sectionTitle} accessibilityRole="header">{t('deepen.triptych.whoLeads')}</Text>
        <View style={styles.pills}>
          {types.map((n) => {
            const on = n === lead;
            return (
              <Pressable
                key={n}
                onPress={() => setLead(n)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${t('result.type')} ${n}, ${typeName(n)}`}
                style={[styles.pill, on && styles.pillOn]}
              >
                <Text style={[styles.pillText, on && styles.pillTextOn]}>{t('deepen.triptych.leads', { n })}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.body}>{leadSentence(lead, locale)}</Text>
        <SheetBlock label={t('deepen.key')} text={sheet.key} accent />
        <Text style={styles.caveat}>{t('deepen.caveat')}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xxl * 2, gap: spacing.md },
  intro: { fontFamily: fonts.sans, fontSize: 14.5, lineHeight: 22, color: colors.textSoft },
  grid: {
    gap: spacing.md, padding: spacing.md, borderRadius: radius.md,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rowLabel: { flex: 1, fontFamily: fonts.sans, fontSize: 14, color: colors.textSoft },
  kicker: {
    fontFamily: fonts.sans, fontSize: 14, fontWeight: '700', letterSpacing: 1,
    color: colors.accentText, marginTop: spacing.sm,
  },
  name: { fontFamily: fonts.serif, fontSize: 24, lineHeight: 31, color: colors.text, marginTop: -spacing.sm },
  lead: { fontFamily: fonts.serifItalic, fontSize: 17, lineHeight: 25, color: colors.text },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 24, color: colors.textSoft },
  sectionTitle: { fontFamily: fonts.serif, fontSize: 21, color: colors.accentText, marginTop: spacing.lg },
  pills: { flexDirection: 'row', gap: spacing.sm },
  pill: {
    flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center',
    borderRadius: radius.full, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.surface,
  },
  pillOn: { backgroundColor: colors.accentStrong, borderColor: colors.accentStrong },
  pillText: { fontFamily: fonts.sans, fontSize: 13.5, fontWeight: '600', color: colors.textSoft },
  pillTextOn: { color: colors.white },
  caveat: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 19, color: colors.textMuted },
});
