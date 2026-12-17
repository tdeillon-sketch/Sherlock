import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { View, Text, Pressable, StyleSheet, TextInput, Alert, AppState } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, fonts, spacing, radius } from '../constants/theme';
import { useT } from '../i18n';
import { auth, isAnonymousUser } from '../constants/firebase';
import { requireAccount } from '../constants/authGate';
import {
  getDailyQuestion, formatRitualDate, isSameQuestion, findQuestion, type RitualQuestion,
} from '../constants/ritualQuestions';
import {
  loadJournal, saveAnswer, syncJournal, todayKey, daysAgo, type RitualEntry,
} from '../constants/ritualJournal';

// ═══════════════════════════════════════════════════════════════
//  "Mon journal" — the question of the day, answered in a few lines.
//  Answers are kept per account on the phone and backed up online
//  (constants/ritualJournal.ts); the full list lives in /journal.
//  When today's question already came up before, the previous answer is
//  shown so the reader can see how they have moved. Shown in Testez-vous;
//  Home shows the question alone (JournalTeaser).
// ═══════════════════════════════════════════════════════════════

// Set once the data note above the answer field has been closed (whole phone).
const DATA_NOTICE_KEY = 'journal:dataNoticeSeen';

// "Already answered?" is checked online for this long at most.
const syncFirst = (uid: string) => Promise.race([
  syncJournal(uid).catch(() => {}),
  new Promise((r) => setTimeout(r, 3000)),
]);

/** The question of the day and the answers, read again on focus and when the
 *  app comes back (it may be another day). */
function useJournalDay() {
  const { locale } = useT();
  const [now, setNow] = useState(() => new Date());
  const [entries, setEntries] = useState<RitualEntry[]>([]);

  // Phone copy first (instant), then a background sync with the account.
  // An answer may also have been deleted from the journal.
  const refresh = useCallback(() => {
    setNow(new Date());
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    let alive = true;
    loadJournal(uid)
      .then((list) => { if (alive) setEntries(list); })
      .then(() => syncJournal(uid))
      .then(() => loadJournal(uid))
      .then((list) => { if (alive) setEntries(list); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  useFocusEffect(refresh);
  useEffect(() => {
    let stop: (() => void) | undefined;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') { stop?.(); stop = refresh(); }
    });
    return () => { stop?.(); sub.remove(); };
  }, [refresh]);

  const question = getDailyQuestion(now);
  const today = todayKey(now);
  const todayEntry = entries.find((e) => e.date === today) ?? null;
  // A question by its saved text, in the current language when it is still in
  // the list. An answer always stays with its own question: it may have been
  // written for another one than today's (the list before an update, or
  // another phone not updated yet).
  const asked = (text: string): { q: RitualQuestion | undefined; text: string } => {
    const q = isSameQuestion(question, text) ? question : findQuestion(text);
    return { q, text: q ? q[locale] : text };
  };
  return { now, setNow, today, entries, setEntries, question, todayEntry, asked, shown: asked(todayEntry?.question ?? question[locale]) };
}

/** On Home: the question alone. It is answered in Testez-vous, the only
 *  place to write, so two drafts can never compete. */
export function JournalTeaser() {
  const { t, locale } = useT();
  const { now, shown, todayEntry } = useJournalDay();
  return (
    <Pressable
      onPress={() => router.navigate((todayEntry ? '/journal' : '/celebrities?journal=1') as never)}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, styles.teaser, pressed && { opacity: 0.8 }]}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>{t('journal.cardEyebrow')} · {formatRitualDate(now, locale)}</Text>
        <View style={[styles.dot, todayEntry && styles.dotDone]} />
      </View>
      <Text style={[styles.question, styles.teaserQuestion]}>« {shown.text} »</Text>
      {todayEntry
        ? <Text style={[styles.doneText, styles.teaserFoot]}>{t('journal.cardDone')}</Text>
        : <Text style={[styles.journalLinkText, styles.teaserFoot]}>{t('journal.cardAnswer')}  →</Text>}
    </Pressable>
  );
}

// The answer being written. Kept while the app runs: the card goes away when
// a case or the casebook opens, the text must not.
interface Draft {
  uid: string;
  day: string;        // the day it is for, even if saved after midnight
  question: string;   // the question text it is saved under
  text: string;
  saved: { ts: number; text: string };   // what it started from (ts 0: nothing)
}
const isChanged = (d: Draft) => d.text.trim() !== d.saved.text.trim();

// Shared by every mounted card: a save may end after the card that started it
// has gone and a new one is on screen.
let store: { draft: Draft | null; saving: boolean } = { draft: null, saving: false };
const listeners = new Set<() => void>();
const setStore = (patch: Partial<typeof store>) => {
  store = { ...store, ...patch };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const setDraft = (draft: Draft | null) => setStore({ draft });

export default function JournalCard() {
  const { t, locale } = useT();
  const { now, setNow, today, entries, setEntries, question, todayEntry, asked, shown: shownToday } = useJournalDay();
  const { draft: anyDraft, saving } = useSyncExternalStore(subscribe, () => store);
  // Only its own account sees a draft.
  const draft = anyDraft && anyDraft.uid === auth.currentUser?.uid ? anyDraft : null;

  // While writing, the card stays on the day and question of the draft.
  const shown = draft ? asked(draft.question) : shownToday;
  const dateLabel = formatRitualDate(draft ? new Date(`${draft.day}T12:00:00`) : now, locale);

  // Card shown again, or a new day, and nothing typed: back to the question.
  // Not checked while typing: clearing the text to start over keeps the field.
  useEffect(() => {
    const d = store.draft;
    if (d && !store.saving && !isChanged(d)) setDraft(null);
  }, []);
  useEffect(() => {
    const d = store.draft;
    if (d && !store.saving && d.day !== today && !isChanged(d)) setDraft(null);
  }, [today]);

  // A save has ended, maybe one started by an earlier card.
  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (saving || !uid) return;
    let alive = true;
    loadJournal(uid).then((list) => { if (alive) setEntries(list); }).catch(() => {});
    return () => { alive = false; };
  }, [saving, setEntries]);

  // Most recent earlier answer to this same question (any language or wording).
  const previous = entries.find((e) => e.date !== today && isSameQuestion(question, e.question)) ?? null;
  const previousDays = previous ? daysAgo(previous.date) : 0;

  // The data note stays above the answer field until it is closed. null while
  // the flag is read, so it never flashes for someone who already closed it.
  const [noticeSeen, setNoticeSeen] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(DATA_NOTICE_KEY)
      .then((v) => { if (alive) setNoticeSeen(v === '1'); })
      .catch(() => { if (alive) setNoticeSeen(false); });
    return () => { alive = false; };
  }, []);
  const dismissNotice = () => {
    setNoticeSeen(true);
    AsyncStorage.setItem(DATA_NOTICE_KEY, '1').catch(() => {});
  };

  // Open the editor with today's answer of the account signed in NOW (after a
  // sign-in, it may be another account that already answered today).
  const opening = useRef(false);
  const justOpened = useRef(false);   // the keyboard comes up on a tap only
  const openEditor = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid || opening.current) return;
    // Typing is never wiped: not by a second tap, nor by signing back in.
    const current = store.draft;
    if (current?.uid === uid && (isChanged(current) || current.day === todayKey())) {
      setDraft({ ...current });
      return;
    }
    opening.current = true;
    try {
      // An answer given today on another phone must be here before editing.
      await syncFirst(uid);
      const list = await loadJournal(uid);
      setEntries(list);
      const day = new Date();   // not the one of the last render
      const existing = list.find((e) => e.date === todayKey(day));
      setNow(day);
      justOpened.current = true;
      setDraft({
        uid,
        day: todayKey(day),
        question: existing ? asked(existing.question).text : getDailyQuestion(day)[locale],
        text: existing?.answer ?? '',
        saved: { ts: existing?.ts ?? 0, text: existing?.answer ?? '' },
      });
    } finally {
      opening.current = false;
    }
  };

  const save = async () => {
    if (saving || !draft) return;
    if (!draft.text.trim()) { setDraft(null); return; }
    setStore({ saving: true });
    try {
      // Answered meanwhile on another phone: ask before replacing.
      await syncFirst(draft.uid);
      const stored = (await loadJournal(draft.uid)).find((e) => e.date === draft.day);
      // May have been typed on, or cancelled.
      const latest = () => (store.draft?.uid === draft.uid && store.draft.day === draft.day ? store.draft : null);
      const answer = latest()?.text.trim();
      if (!answer) return;
      if (stored && stored.ts !== draft.saved.ts && stored.answer !== answer) {
        const excerpt = stored.answer.length > 200 ? `${stored.answer.slice(0, 200)}…` : stored.answer;
        const replace = await new Promise<boolean>((resolve) => {
          Alert.alert(t('journal.replaceTitle'), `${excerpt}\n\n${t('journal.replaceBody')}`, [
            { text: t('journal.cancel'), style: 'cancel', onPress: () => resolve(false) },
            { text: t('journal.replace'), style: 'destructive', onPress: () => resolve(true) },
          ]);
        });
        if (!replace) return;
      }
      const entry = await saveAnswer(draft.uid, { question: draft.question, answer, locale, date: draft.day });
      if (entry) setEntries((list) => [entry, ...list.filter((e) => e.date !== entry.date)]);
      // Typed on while it was being written: that text stays open.
      const after = latest();
      if (after && entry && after.text.trim() !== answer) {
        setDraft({ ...after, saved: { ts: entry.ts, text: entry.answer } });
      } else if (after) setDraft(null);
    } catch {
      // Not written: the text stays on screen so nothing is lost.
    } finally {
      setStore({ saving: false });
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>{t('journal.cardEyebrow')} · {dateLabel}</Text>
        <View style={[styles.dot, todayEntry && styles.dotDone]} />
      </View>
      {shown.q && <Text style={styles.area}>{t(`journalExtras.area.${shown.q.area}`)}</Text>}
      <Text style={styles.question}>« {shown.text} »</Text>

      {previous && !todayEntry && !draft && (
        <View style={styles.previous}>
          <Text style={styles.previousLabel}>
            {previousDays === 1
              ? t('journal.previousAnswerOne')
              : t('journal.previousAnswer', { n: previousDays })}
          </Text>
          <Text style={styles.previousText} numberOfLines={4}>{previous.answer}</Text>
        </View>
      )}

      {draft ? (
        <View style={styles.noteWrap}>
          {noticeSeen === false && (
            <View style={styles.notice}>
              <Text style={styles.noticeTitle} accessibilityRole="header">{t('dataNotice.journalTitle')}</Text>
              <Text style={styles.noticeBody}>{t('dataNotice.journalBody')}</Text>
              <Pressable
                onPress={dismissNotice}
                accessibilityRole="button"
                style={({ pressed }) => [styles.noticeBtn, pressed && { opacity: 0.6 }]}
              >
                <Text style={styles.noticeBtnText}>{t('dataNotice.journalDismiss')}</Text>
              </Pressable>
            </View>
          )}
          <Text style={styles.noteLabel}>{t('journal.cardNoteTitle')}</Text>
          <TextInput
            value={draft.text}
            onChangeText={(text) => setDraft({ ...draft, text })}
            placeholder={t('journal.cardNotePlaceholder')}
            placeholderTextColor={colors.textMuted}
            style={styles.noteInput}
            multiline
            numberOfLines={4}
            maxLength={5000}
            autoFocus={justOpened.current}
          />
          <View style={styles.ctaRow}>
            <Pressable
              onPress={save}
              disabled={saving}
              accessibilityRole="button"
              style={({ pressed }) => [styles.ctaPrimary, (pressed || saving) && { opacity: 0.6 }]}
            >
              <Text style={styles.ctaPrimaryText}>{t('journal.cardSave')}</Text>
            </Pressable>
            <Pressable
              onPress={() => setDraft(null)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.ctaSecondary, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.ctaSecondaryText}>{t('journal.cardCancel')}</Text>
            </Pressable>
          </View>
        </View>
      ) : todayEntry ? (
        <View style={styles.doneRow}>
          <Text style={styles.doneText}>{t('journal.cardDone')}</Text>
          <Pressable
            onPress={() => requireAccount(() => { void openEditor(); })}
            accessibilityRole="button"
            style={({ pressed }) => [styles.editBtn, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.editText}>{t('journal.cardEdit')}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.ctaRow}>
          <Pressable
            onPress={() => requireAccount(() => { void openEditor(); })}
            accessibilityRole="button"
            style={({ pressed }) => [styles.ctaPrimary, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.ctaPrimaryText}>{t('journal.cardAnswer')}</Text>
          </Pressable>
        </View>
      )}
      {!draft && !todayEntry && isAnonymousUser() && (
        <Text style={styles.anonHint}>{t('journal.anonHint')}</Text>
      )}

      <Pressable
        onPress={() => router.push('/journal' as never)}
        accessibilityRole="link"
        style={({ pressed }) => [styles.journalLink, pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.journalLinkText}>{t('journal.viewJournal')}  →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.md,
  },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: spacing.sm,
  },
  eyebrow: {
    fontFamily: fonts.sans, fontSize: 10, letterSpacing: 1.8,
    color: colors.textMuted, fontWeight: '700', textTransform: 'uppercase',
  },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  dotDone: { backgroundColor: colors.success },
  area: {
    fontFamily: fonts.sans, fontSize: 12, fontWeight: '600', color: colors.accentText,
    marginBottom: spacing.xs,
  },
  question: {
    fontFamily: fonts.serifItalic, fontSize: 15, lineHeight: 23,
    color: colors.text,
  },
  previous: {
    marginTop: spacing.md, paddingLeft: spacing.sm,
    borderLeftWidth: 2, borderLeftColor: colors.accent,
  },
  previousLabel: {
    fontFamily: fonts.sans, fontSize: 12, fontWeight: '600', color: colors.textMuted,
  },
  previousText: {
    fontFamily: fonts.sans, fontSize: 13.5, lineHeight: 20, color: colors.textSoft, marginTop: 4,
  },
  ctaRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  ctaPrimary: {
    flex: 1,
    minHeight: 44, justifyContent: 'center',
    backgroundColor: colors.bg,
    borderRadius: radius.sm,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  ctaPrimaryText: { fontFamily: fonts.sans, fontSize: 13, color: colors.text, fontWeight: '600' },
  ctaSecondary: {
    minHeight: 44, justifyContent: 'center',
    paddingVertical: 10, paddingHorizontal: spacing.md,
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm,
    alignItems: 'center',
  },
  ctaSecondaryText: { fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted },
  doneRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: spacing.sm, marginTop: spacing.sm,
  },
  doneText: { flex: 1, fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSoft },
  editBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.sm },
  editText: { fontFamily: fonts.sans, fontSize: 13, fontWeight: '600', color: colors.accentText },
  noteWrap: { marginTop: spacing.sm },
  notice: {
    backgroundColor: colors.bg,
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm,
    borderLeftWidth: 2, borderLeftColor: colors.accent,
    paddingTop: spacing.sm, paddingHorizontal: spacing.sm,
    marginBottom: spacing.md,
  },
  noticeTitle: { fontFamily: fonts.sans, fontSize: 12.5, fontWeight: '700', color: colors.text },
  noticeBody: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, color: colors.textSoft, marginTop: 4 },
  noticeBtn: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.xs },
  noticeBtnText: { fontFamily: fonts.sans, fontSize: 13, fontWeight: '600', color: colors.accentText },
  noteLabel: {
    fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted,
    letterSpacing: 1, textTransform: 'uppercase', fontWeight: '700',
    marginBottom: spacing.xs,
  },
  noteInput: {
    fontFamily: fonts.sans, fontSize: 14, color: colors.text,
    backgroundColor: colors.bg,
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm,
    padding: spacing.sm, minHeight: 80, textAlignVertical: 'top',
  },
  anonHint: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textMuted, marginTop: spacing.sm },
  teaser: { borderRadius: radius.lg, borderColor: colors.subtle12 },
  teaserQuestion: { fontSize: 17, lineHeight: 26 },
  teaserFoot: { flex: 0, marginTop: spacing.md },
  journalLink: { marginTop: spacing.xs, minHeight: 44, justifyContent: 'center', alignItems: 'flex-end' },
  journalLinkText: { fontFamily: fonts.sans, fontSize: 13, color: colors.accentText, fontWeight: '600' },
});
