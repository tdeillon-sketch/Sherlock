import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, TextInput } from 'react-native';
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
//  shown so the reader can see how they have moved. Shown in Testez-vous.
// ═══════════════════════════════════════════════════════════════

// Set once the data note above the answer field has been closed (whole phone).
const DATA_NOTICE_KEY = 'journal:dataNoticeSeen';

export default function JournalCard() {
  const { t, locale } = useT();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  // The question text the answer being edited is saved under.
  const [editQuestion, setEditQuestion] = useState('');
  const [entries, setEntries] = useState<RitualEntry[]>([]);
  const now = new Date();
  const question = getDailyQuestion(now);
  const questionText = locale === 'en' ? question.en : question.fr;
  const dateLabel = formatRitualDate(now, locale);

  const today = todayKey();
  const todayEntry = entries.find((e) => e.date === today) ?? null;
  // The question an answer of today belongs to. Usually today's question, but
  // it may have been written for another one (the list before an update, or
  // another phone not updated yet): the answer always stays with its own
  // question, shown in the current language when it is still in the list.
  const askedFor = (entry: RitualEntry | null): { q: RitualQuestion | undefined; text: string } => {
    if (!entry || isSameQuestion(question, entry.question)) return { q: question, text: questionText };
    const q = findQuestion(entry.question);
    return { q, text: q ? (locale === 'en' ? q.en : q.fr) : entry.question };
  };
  const shown = askedFor(todayEntry);
  // Most recent earlier answer to this same question (any language or wording).
  const previous = entries.find((e) => e.date !== today && isSameQuestion(question, e.question)) ?? null;
  const previousDays = previous ? daysAgo(previous.date) : 0;

  // Phone copy first (instant), then a background sync with the account.
  // Refreshed on focus: an answer may have been deleted from the journal.
  const refresh = useCallback(() => {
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

  const close = () => { setOpen(false); setNote(''); };

  // Open the editor with today's answer of the account signed in NOW (after a
  // sign-in, it may be another account that already answered today).
  const opening = useRef(false);
  const openEditor = async () => {
    if (opening.current || open) return; // a second tap must not wipe typing
    opening.current = true;
    try {
    const uid = auth.currentUser?.uid;
    let existing = todayEntry;
    if (uid) {
      // An answer given today on another phone must be here before editing.
      await Promise.race([syncJournal(uid), new Promise((r) => setTimeout(r, 3000))]);
      const list = await loadJournal(uid).catch(() => null);
      if (list) {
        setEntries(list);
        existing = list.find((e) => e.date === todayKey()) ?? null;
      }
    }
    setNote(existing?.answer ?? '');
    setEditQuestion(askedFor(existing).text);
    setOpen(true);
    } finally {
      opening.current = false;
    }
  };

  const save = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    if (note.trim()) {
      try {
        const saved = await saveAnswer(uid, { question: editQuestion || questionText, answer: note, locale });
        if (saved) setEntries((list) => [saved, ...list.filter((e) => e.date !== saved.date)]);
      } catch {
        return; // keep the text on screen so nothing is lost
      }
    }
    close();
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>{t('journal.cardEyebrow')} · {dateLabel}</Text>
        <View style={[styles.dot, todayEntry && styles.dotDone]} />
      </View>
      {shown.q && <Text style={styles.area}>{t(`journalExtras.area.${shown.q.area}`)}</Text>}
      <Text style={styles.question}>« {shown.text} »</Text>

      {previous && !todayEntry && !open && (
        <View style={styles.previous}>
          <Text style={styles.previousLabel}>
            {previousDays === 1
              ? t('journal.previousAnswerOne')
              : t('journal.previousAnswer', { n: previousDays })}
          </Text>
          <Text style={styles.previousText} numberOfLines={4}>{previous.answer}</Text>
        </View>
      )}

      {open ? (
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
            value={note}
            onChangeText={setNote}
            placeholder={t('journal.cardNotePlaceholder')}
            placeholderTextColor={colors.textMuted}
            style={styles.noteInput}
            multiline
            numberOfLines={4}
            maxLength={5000}
            autoFocus
          />
          <View style={styles.ctaRow}>
            <Pressable
              onPress={save}
              accessibilityRole="button"
              style={({ pressed }) => [styles.ctaPrimary, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.ctaPrimaryText}>{t('journal.cardSave')}</Text>
            </Pressable>
            <Pressable
              onPress={close}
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
      {!open && !todayEntry && isAnonymousUser() && (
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
  journalLink: { marginTop: spacing.xs, minHeight: 44, justifyContent: 'center', alignItems: 'flex-end' },
  journalLinkText: { fontFamily: fonts.sans, fontSize: 13, color: colors.accentText, fontWeight: '600' },
});
