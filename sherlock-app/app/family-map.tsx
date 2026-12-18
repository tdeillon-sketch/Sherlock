import React, { useCallback, useState, useRef } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { withLevelGate } from '../components/LockedFeature';
import { colors, fonts, spacing, radius } from '../constants/theme';
import { auth, loadFamily, type Family, type FamilyMember } from '../constants/firebase';
import { openDuo } from '../constants/duoIntent';
import { centerOf, type Center } from '../constants/deepen';
import { CENTER_ORDER, familyPairs } from '../utils/duo';
import { TYPES } from '../constants/data';
import { useT } from '../i18n';
import { requestProcheMode, openNewTest } from '../constants/quizIntent';
import DetectiveRules from '../components/DetectiveRules';

// B — "Carte de famille" : modélise le foyer comme un SYSTÈME (pas une liste).
// Centre de gravité tête/cœur/ventre, puis les duos : chacun ouvre l'onglet
// Duo sur les deux personnes.

// Opens at its level (constants/levels.ts); before that, what opens it.
export default withLevelGate('familyMap', FamilyMapContent, { showBack: true });

function FamilyMapContent() {
  const { t } = useT();
  const [family, setFamily] = useState<Family | null>(null);
  const [loaded, setLoaded] = useState(false);
  // Not loaded (offline): say so, rather than "add people" to a family that
  // may already be saved.
  const [failed, setFailed] = useState(false);
  // Read in the callback (not a dependency: a new family would reload it).
  const familyRef = useRef(family);
  familyRef.current = family;

  const load = useCallback(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) { setLoaded(true); return; }
    loadFamily(uid)
      .then((f) => { setFamily(f); setFailed(false); })
      // A family already on screen stays (a refresh on focus failed).
      .catch(() => { if (!familyRef.current) setFailed(true); })
      .finally(() => setLoaded(true));
  }, []);
  useFocusEffect(load);

  const members: FamilyMember[] = family
    ? [...(family.self ? [family.self] : []), ...family.adults, ...family.children]
        .filter(m => m.type != null && (m.type as number) >= 1 && (m.type as number) <= 9)
    : [];

  const nameOf = (m: FamilyMember) => (m.kind === 'self' ? t('family.me') : m.name);
  const colorOf = (typeNum: number) => TYPES[typeNum - 1]?.color ?? colors.accent;

  // Center of gravity
  const byCenter: Record<Center, FamilyMember[]> = { gut: [], heart: [], head: [] };
  members.forEach(m => { byCenter[centerOf(m.type as number)].push(m); });
  const maxCount = Math.max(byCenter.gut.length, byCenter.heart.length, byCenter.head.length);
  const lone: FamilyMember[] = CENTER_ORDER
    .filter(c => byCenter[c].length === 1 && maxCount > 1)
    .map(c => byCenter[c][0]);

  const pairs = familyPairs(members);

  const header = (
    <View style={styles.topBar}>
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        style={styles.backBtn}
      >
        <Text style={styles.backBtnText}>‹</Text>
      </Pressable>
      <Text style={styles.topTitle}>{t('familyMap.title')}</Text>
      <View style={styles.backBtn} />
    </View>
  );

  if (!loaded) return <View style={styles.container}>{header}</View>;

  if (failed) {
    return (
      <View style={styles.container}>
        {header}
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.empty}>{t('familyMap.loadError')}</Text>
          <Pressable
            onPress={() => { setLoaded(false); load(); }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.emptyCta, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.emptyCtaText}>{t('familyMap.retry')}</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  if (members.length < 2) {
    return (
      <View style={styles.container}>
        {header}
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.empty}>{t('familyMap.needTwo')}</Text>
          <Pressable
            // Back to the existing tabs, on the choice of who to test.
            onPress={() => openNewTest(true)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.emptyCta, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.emptyCtaText}>{t('family.emptyCta')}  →</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {header}
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* The detective's rules: a map to understand, not to label. Rule 3
            leads to the Quiz tab, on the "Un proche" choice. */}
        <Text style={styles.mapIntro}>{t('detectiveRules.mapIntro')}</Text>
        <DetectiveRules
          style={styles.rulesCard}
          onCtaPress={() => {
            requestProcheMode();
            // dismissTo: back to the existing tabs, on the Quiz tab (no second tab stack)
            router.dismissTo('/quiz' as never);
          }}
        />

        {/* Center of gravity */}
        <Text style={styles.sectionTitle}>{t('familyMap.centerTitle')}</Text>
        <View style={styles.centerCard}>
          {CENTER_ORDER.map(c => (
            <View key={c} style={styles.centerRow}>
              <Text style={styles.centerLabel}>{t(`familyMap.${c}`)}</Text>
              <View style={styles.centerMembers}>
                {byCenter[c].length === 0
                  ? <Text style={styles.centerEmpty}>{t('familyMap.centerNone')}</Text>
                  : byCenter[c].map(m => (
                      <View key={m.id} style={[styles.chip, { borderColor: colorOf(m.type as number) }]}>
                        <Text style={styles.chipNum}>{m.type}</Text>
                        <Text style={styles.chipName}>{nameOf(m)}</Text>
                      </View>
                    ))}
              </View>
            </View>
          ))}
        </View>
        {lone.map(m => (
          <Text key={m.id} style={styles.overlooked}>
            {m.kind === 'self' ? t('familyMap.overlookedSelf') : t('familyMap.overlooked', { name: nameOf(m) })}
          </Text>
        ))}

        {/* Dyads */}
        <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>{t('familyMap.dynamicsTitle')}</Text>
        {pairs.map(([a, b]) => {
          const rel = a.kind === 'child' ? 'relChildren'
            : b.kind !== 'child' ? 'relAdults'
              : a.kind === 'self' ? 'relParentChild' : 'relAdultChild';
          const names = t('duo.pair', { a: a.kind === 'self' ? t('duo.you') : a.name, b: b.name });
          return (
            <Pressable
              key={`${a.id}-${b.id}`}
              onPress={() => openDuo(a.id, b.id, true)}
              accessibilityRole="link"
              accessibilityLabel={`${names}. ${t(`familyMap.${rel}`)}`}
              style={({ pressed }) => [styles.pairCard, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.dot, { backgroundColor: colorOf(a.type as number) }]} />
              <View style={[styles.dot, styles.dotOver, { backgroundColor: colorOf(b.type as number) }]} />
              <View style={styles.pairText}>
                <Text style={styles.pairNames}>{names}</Text>
                <Text style={styles.pairRel}>{t(`familyMap.${rel}`)}</Text>
              </View>
              <Text style={styles.pairArrow}>›</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: spacing.xxl + spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.xs,
  },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  backBtnText: { fontFamily: fonts.sans, fontSize: 28, color: colors.text, lineHeight: 32 },
  topTitle: { fontFamily: fonts.serif, fontSize: 16, color: colors.text },

  empty: { fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted, textAlign: 'center', padding: spacing.xl, lineHeight: 21 },
  emptyCta: {
    alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.accent, borderRadius: radius.full,
  },
  emptyCtaText: { fontFamily: fonts.sans, fontSize: 14, fontWeight: '600', color: colors.accentText },

  mapIntro: {
    fontFamily: fonts.serifItalic, fontSize: 14, lineHeight: 20, color: colors.textSoft,
    marginBottom: spacing.sm,
  },
  rulesCard: { marginBottom: spacing.xl },

  sectionTitle: {
    fontFamily: fonts.sans, fontSize: 12, fontWeight: '700', color: colors.accentText,
    letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: spacing.sm,
  },

  centerCard: {
    backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    padding: spacing.md, gap: spacing.md,
  },
  centerRow: { gap: spacing.xs },
  centerLabel: { fontFamily: fonts.serif, fontSize: 14, color: colors.text },
  centerMembers: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  centerEmpty: { fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted, fontStyle: 'italic' },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.full, borderWidth: 1.5,
    backgroundColor: colors.bg,
  },
  chipNum: { fontFamily: fonts.serif, fontSize: 12, fontWeight: '700', color: colors.textSoft },
  chipName: { fontFamily: fonts.sans, fontSize: 13, color: colors.text },

  overlooked: {
    fontFamily: fonts.serifItalic, fontSize: 13, color: colors.textSoft,
    lineHeight: 19, marginTop: spacing.sm,
  },

  pairCard: {
    flexDirection: 'row', alignItems: 'center', minHeight: 60,
    backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    paddingVertical: 12, paddingHorizontal: spacing.md, marginBottom: spacing.sm,
  },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.surface },
  dotOver: { marginLeft: -7 },
  pairText: { flex: 1, marginLeft: spacing.md },
  pairNames: { fontFamily: fonts.serif, fontSize: 16, lineHeight: 22, color: colors.text },
  pairRel: { fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted, marginTop: 1 },
  pairArrow: { fontFamily: fonts.sans, fontSize: 24, color: colors.accentText, marginLeft: spacing.sm },
});
