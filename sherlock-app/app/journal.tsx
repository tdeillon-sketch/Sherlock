// ═══════════════════════════════════════════════════════════════
//  Mon journal — past answers to the question of the day (per account,
//  backed up online: see constants/ritualJournal.ts).
// ═══════════════════════════════════════════════════════════════

import { useEffect, useState, useCallback, useMemo } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { withLevelGate } from '../components/LockedFeature';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, spacing, radius } from '../constants/theme';
import {
  loadJournal, deleteAnswer, syncJournal, formatEntryDay,
  type RitualEntry, type JournalSyncState,
} from '../constants/ritualJournal';
import { findQuestion, RITUAL_AREAS, type RitualArea } from '../constants/ritualQuestions';
import { useT } from '../i18n';
import { auth, trackScreen } from '../constants/firebase';
import { hapticSelection } from '../utils/haptics';

type AreaFilter = RitualArea | 'all';

// Opens at its level (constants/levels.ts); before that, what opens it.
export default withLevelGate('journal', JournalContent, { showBack: true });

function JournalContent() {
  const { t, locale } = useT();
  const [entries, setEntries] = useState<RitualEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncState, setSyncState] = useState<JournalSyncState | null>(null);
  const [filter, setFilter] = useState<AreaFilter>('all');

  // Area of each answer, from the question it was saved with (earlier
  // wordings included). None when that question is no longer in the list.
  const areaByDate = useMemo(() => {
    const map = new Map<string, RitualArea>();
    for (const e of entries) {
      const q = findQuestion(e.question);
      if (q) map.set(e.date, q.area);
    }
    return map;
  }, [entries]);
  // Chips only for the areas that have answers, and only when there are two or more.
  const areas = useMemo(() => {
    const present = new Set(areaByDate.values());
    return RITUAL_AREAS.filter((a) => present.has(a));
  }, [areaByDate]);
  const showFilters = areas.length >= 2;
  // Back to "all" when the chosen area has no answer left (after a delete).
  const activeFilter: AreaFilter =
    showFilters && filter !== 'all' && areas.includes(filter) ? filter : 'all';
  const shown = activeFilter === 'all'
    ? entries
    : entries.filter((e) => areaByDate.get(e.date) === activeFilter);

  // Phone copy first, then sync with the account and show the result.
  const refresh = useCallback(async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) { setLoading(false); return; }
    try {
      setEntries(await loadJournal(uid));
    } finally {
      setLoading(false);
    }
    const state = await syncJournal(uid);
    setSyncState(state);
    setEntries(await loadJournal(uid));
  }, []);

  useEffect(() => { refresh().catch(() => {}); }, [refresh]);
  useEffect(() => { trackScreen('journal').catch(() => {}); }, []);

  const handleDelete = (entry: RitualEntry) => {
    Alert.alert(
      t('journal.deleteConfirmTitle'),
      t('journal.deleteConfirmBody'),
      [
        { text: t('journal.cancel'), style: 'cancel' },
        {
          text: t('journal.delete'),
          style: 'destructive',
          onPress: async () => {
            const uid = auth.currentUser?.uid;
            if (!uid) return;
            await deleteAnswer(uid, entry.date);
            setEntries((list) => list.filter((e) => e.date !== entry.date));
          },
        },
      ],
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backButton} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </Pressable>
        <Text style={styles.topBarTitle}>{t('journal.title')}</Text>
        <View style={{ width: 26 }} />
      </View>

      <View style={styles.header}>
        <Text style={styles.heroTitle}>{t('journal.heroTitle')}</Text>
        <Text style={styles.heroSub}>{t('journal.heroSub')}</Text>
        {(syncState === 'pending' || syncState === 'blocked') && entries.length > 0 && (
          <Text style={styles.syncNote}>{t('journal.syncPending')}</Text>
        )}
      </View>

      {loading ? (
        <Text style={styles.loadingText}>{t('common.loading')}</Text>
      ) : entries.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>📖</Text>
          <Text style={styles.emptyTitle}>{t('journal.emptyTitle')}</Text>
          <Text style={styles.emptyDesc}>{t('journal.emptyDesc')}</Text>
        </View>
      ) : (
        <>
          {showFilters && (
            <View style={styles.filters}>
              {(['all', ...areas] as AreaFilter[]).map((a) => {
                const selected = a === activeFilter;
                return (
                  <Pressable
                    key={a}
                    onPress={() => {
                      if (selected) return;
                      hapticSelection();
                      setFilter(a);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    hitSlop={{ top: 4, bottom: 4 }}
                    style={({ pressed }) => [styles.chip, selected && styles.chipActive, pressed && { opacity: 0.85 }]}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                      {a === 'all' ? t('journalExtras.filterAll') : t(`journalExtras.area.${a}`)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
          <View style={styles.list}>
            {shown.map((entry) => {
              const area = areaByDate.get(entry.date);
              return (
                <View key={entry.date} style={styles.entryCard}>
                  <View style={styles.entryHeader}>
                    <Text style={styles.entryDate}>{formatEntryDay(entry.date, locale)}</Text>
                    <Pressable
                      onPress={() => handleDelete(entry)}
                      accessibilityRole="button"
                      accessibilityLabel={t('journal.delete')}
                      style={({ pressed }) => [styles.deleteBtn, pressed && { opacity: 0.6 }]}
                    >
                      <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                    </Pressable>
                  </View>
                  {area && <Text style={styles.entryArea}>{t(`journalExtras.area.${area}`)}</Text>}
                  <Text style={styles.entryQuestion}>« {entry.question} »</Text>
                  <View style={styles.entryDivider} />
                  <Text style={styles.entryAnswer}>{entry.answer}</Text>
                </View>
              );
            })}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { paddingBottom: spacing.xxl + spacing.xl },

  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 56, paddingHorizontal: spacing.md, paddingBottom: spacing.sm,
  },
  backButton: { padding: 4 },
  topBarTitle: {
    fontFamily: fonts.serif, fontSize: 16, color: colors.text,
  },

  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md, paddingBottom: spacing.lg,
  },
  heroTitle: {
    fontFamily: fonts.serif, fontSize: 26, lineHeight: 32,
    color: colors.text, marginBottom: spacing.xs,
  },
  heroSub: {
    fontFamily: fonts.sans, fontSize: 13, lineHeight: 19,
    color: colors.textMuted,
  },
  syncNote: {
    fontFamily: fonts.sans, fontSize: 12, lineHeight: 18,
    color: colors.textMuted, marginTop: spacing.sm, fontStyle: 'italic',
  },

  loadingText: {
    fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted,
    textAlign: 'center', marginTop: 60,
  },

  emptyCard: {
    marginHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyEmoji: { fontSize: 40, marginBottom: spacing.xs },
  emptyTitle: {
    fontFamily: fonts.serif, fontSize: 18,
    color: colors.text, textAlign: 'center',
  },
  emptyDesc: {
    fontFamily: fonts.sans, fontSize: 14, lineHeight: 21,
    color: colors.textMuted, textAlign: 'center',
  },

  filters: {
    flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm,
    paddingHorizontal: spacing.md, marginBottom: spacing.md,
  },
  chip: {
    minHeight: 36, justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.accentFill,
    borderColor: colors.accent,
  },
  chipText: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSoft },
  chipTextActive: { color: colors.accentText, fontWeight: '700' },

  list: {
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  entryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.md,
  },
  entryHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: -spacing.sm, marginRight: -spacing.sm,
  },
  deleteBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  entryDate: {
    fontFamily: fonts.sans, fontSize: 11,
    color: colors.textMuted, letterSpacing: 0.5, textTransform: 'uppercase', fontWeight: '700',
  },
  entryArea: {
    fontFamily: fonts.sans, fontSize: 12, fontWeight: '600', color: colors.accentText,
    marginBottom: spacing.xs,
  },
  entryQuestion: {
    fontFamily: fonts.serifItalic, fontSize: 14, lineHeight: 21,
    color: colors.textSoft,
  },
  entryDivider: {
    height: 1, backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  entryAnswer: {
    fontFamily: fonts.sans, fontSize: 14, lineHeight: 22,
    color: colors.text,
  },
});
