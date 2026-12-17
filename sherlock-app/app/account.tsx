// ═══════════════════════════════════════════════════════════════
//  ACCOUNT SCREEN — settings, sign-out, delete account
//
//  App Store guideline 5.1.1(v) requires apps that support account
//  creation to also offer in-app account deletion. This screen is
//  the entry point for that.
// ═══════════════════════════════════════════════════════════════

import React, { useCallback, useEffect, useReducer, useState } from 'react';
import {
  View, Text, Pressable, StyleSheet, Alert, ScrollView, ActivityIndicator, Platform,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { onIdTokenChanged } from 'firebase/auth';
import { colors, fonts, spacing, radius } from '../constants/theme';
import {
  auth, signOut, deleteAccount, isAppleSignedIn, isGoogleSignedIn, isAnonymousUser, trackScreen,
} from '../constants/firebase';
import { openSignIn, requireReauth } from '../constants/authGate';
import { useT } from '../i18n';
import AppIcon from '../components/AppIcon';
import { prepareJournalSignOut, clearLocalJournal, stopJournalSync } from '../constants/ritualJournal';
import { FEEDBACK_EMAIL, openFeedbackEmail } from '../utils/feedback';
import { openPrivacyPolicy } from '../utils/privacy';

export default function AccountScreen() {
  const [busy, setBusy] = useState<null | 'signout' | 'delete'>(null);
  const { t, locale, setLocale } = useT();
  useEffect(() => { trackScreen('account').catch(() => {}); }, []);
  // Re-read the account after a sign-in / link (a link keeps the same user
  // object, so nothing else would redraw this screen).
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  useEffect(() => onIdTokenChanged(auth, () => redraw()), []);
  useFocusEffect(useCallback(() => { redraw(); }, []));

  const user = auth.currentUser;
  const anonymous = isAnonymousUser(user);
  const provider = isAppleSignedIn(user) ? 'Apple'
                 : isGoogleSignedIn(user) ? 'Google'
                 : '';

  const handleSignOut = async () => {
    if (busy) return;
    setBusy('signout');
    try {
      // Send pending journal answers first, then drop the phone copy.
      const uid = auth.currentUser?.uid;
      if (uid) await prepareJournalSignOut(uid);
      // The root layout then starts a fresh session without an account and
      // remounts every screen (nothing of this account stays in memory).
      await signOut();
    } catch (e: any) {
      Alert.alert(t('account.signOutErrorTitle'), e?.message ?? t('account.signOutErrorBody'));
    } finally {
      setBusy(null);
    }
  };

  const performDelete = async (afterReauth = false) => {
    // Confirm the identity FIRST, before anything is deleted (skipped right
    // after that confirmation, so nothing can loop it):
    //  - Apple (on iPhone): always. Revoking Sign in with Apple (App Store
    //    rule) needs the one-time code of an Apple sheet shown just before.
    //  - Otherwise, when signed in a while ago (Firebase would refuse the
    //    final step; a phone clock ahead can't loop it either).
    const current = auth.currentUser;
    if (current && !current.isAnonymous && !afterReauth) {
      let confirm = Platform.OS === 'ios' && isAppleSignedIn(current);
      if (!confirm) {
        const info = await current.getIdTokenResult().catch(() => null);
        const age = info ? Date.now() - Date.parse(info.authTime) : Infinity;
        confirm = !(age < 4 * 60 * 1000);
      }
      // Straight to the confirmation screen: it says why, and that the
      // deletion finishes right after.
      if (confirm) { requireReauth(() => { performDelete(true); }); return; }
    }
    setBusy('delete');
    const uid = auth.currentUser?.uid;
    const hadAccount = !isAnonymousUser(auth.currentUser);
    // No journal upload may land after the online copy has been listed.
    if (uid) stopJournalSync(uid);
    try {
      const { appleRevoked } = await deleteAccount();
      if (uid) await clearLocalJournal(uid);
      // Always say it is done (the app then looks as before: a fresh session
      // without an account). Apple could not be told (offline, timeout): say
      // where the user can remove 5herlock from their Apple Account.
      if (!hadAccount) Alert.alert(t('account.erasedTitle'), t('account.erasedBody'));
      else Alert.alert(t('account.deletedTitle'), t(appleRevoked === false ? 'account.deletedAppleBody' : 'account.deletedBody'));
      // The root layout starts a fresh session without an account and
      // remounts every screen.
    } catch (e: any) {
      const code = e?.code as string | undefined;
      if (code === 'auth/requires-recent-login') {
        // The data was already deleted online before this error. Firebase
        // wants a recent sign-in to delete the account itself: confirm the
        // identity with the same Apple / Google account, then finish. (For
        // Apple, that sheet also brings a new code: the retry revokes too.)
        if (uid) await clearLocalJournal(uid);
        // Without an account there is nothing to confirm: the data is gone,
        // start a fresh session.
        if (isAnonymousUser(auth.currentUser)) {
          await signOut().catch(() => {});
          Alert.alert(t('account.erasedTitle'), t('account.erasedBody'));
          return;
        }
        Alert.alert(
          t('account.reauthTitle'),
          t('account.reauthBody'),
          [
            { text: t('account.reauthAction'), onPress: () => requireReauth(() => { performDelete(true); }) },
            { text: t('account.cancel'), style: 'cancel' },
          ],
        );
      } else {
        // Offline or server error: nothing was deleted, the user can retry.
        Alert.alert(t('account.deleteFailedTitle'), t('account.deleteFailedBody'));
      }
    } finally {
      setBusy(null);
    }
  };

  const handleDelete = () => {
    if (busy) return;
    Alert.alert(
      t(anonymous ? 'account.eraseConfirmTitle' : 'account.deleteConfirmTitle'),
      t(anonymous ? 'account.eraseConfirmBody' : 'account.deleteConfirmBody'),
      [
        { text: t('account.cancel'), style: 'cancel' },
        {
          text: t('account.deleteConfirmAction'),
          style: 'destructive',
          onPress: () => {
            // Second confirmation, per Apple's "prevent accidental deletion"
            Alert.alert(
              t('account.deleteConfirm2Title'),
              t(anonymous ? 'account.eraseConfirm2Body' : 'account.deleteConfirm2Body'),
              [
                { text: t('account.cancel'), style: 'cancel' },
                {
                  text: t('account.deleteConfirm2Action'),
                  style: 'destructive',
                  onPress: () => { performDelete(); },
                },
              ],
            );
          },
        },
      ],
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t('common.back')} style={styles.backBtn}>
          <Text style={styles.backBtnText}>‹</Text>
        </Pressable>
        <Text style={styles.topTitle}>{t('account.title')}</Text>
        <View style={styles.backBtn} />
      </View>

      {/* ── Identity card ── */}
      {anonymous ? (
        <View style={styles.card}>
          <Text style={styles.feedbackBody}>{t('account.noAccount')}</Text>
          <Pressable
            onPress={openSignIn}
            accessibilityRole="button"
            style={({ pressed }) => [styles.feedbackBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.feedbackBtnText}>{t('account.createAccount')}</Text>
          </Pressable>
        </View>
      ) : (
      <View style={styles.card}>
        <Text style={styles.cardLabel}>{t('account.connectedWith')}</Text>
        <Text style={styles.cardValue}>{provider}</Text>
        {user?.email && (
          <>
            <Text style={[styles.cardLabel, { marginTop: spacing.md }]}>{t('account.emailLabel')}</Text>
            <Text style={styles.cardValue}>{user.email}</Text>
          </>
        )}
      </View>
      )}

      {/* ── Language selector ── */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>{t('account.languageSection')}</Text>
        <View style={styles.langRow}>
          <Pressable
            onPress={() => setLocale('fr')}
            style={({ pressed }) => [
              styles.langBtn,
              locale === 'fr' && styles.langBtnActive,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.langBtnText, locale === 'fr' && styles.langBtnTextActive]}>
              🇫🇷  {t('account.languageFr')}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setLocale('en')}
            style={({ pressed }) => [
              styles.langBtn,
              locale === 'en' && styles.langBtnActive,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.langBtnText, locale === 'en' && styles.langBtnTextActive]}>
              🇬🇧  {t('account.languageEn')}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* ── Feedback: write to Thomas ── */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>{t('feedback.cardTitle')}</Text>
        <Text style={styles.feedbackBody}>{t('feedback.cardBody')}</Text>
        <Text selectable style={styles.feedbackEmail}>{FEEDBACK_EMAIL}</Text>
        <Pressable
          onPress={() => openFeedbackEmail(t)}
          accessibilityRole="link"
          style={({ pressed }) => [styles.feedbackBtn, pressed && { opacity: 0.85 }]}
        >
          <AppIcon name="mail" size={20} line={colors.accentText} />
          <Text style={styles.feedbackBtnText}>{t('feedback.cta')}</Text>
        </Pressable>
      </View>

      {/* ── Privacy policy ── */}
      <Pressable
        onPress={openPrivacyPolicy}
        accessibilityRole="link"
        style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.85 }]}
      >
        <Text style={styles.actionBtnText}>{t('account.privacyPolicy')}</Text>
      </Pressable>

      {/* ── Sign out (only with an account: without one, it would lose the data) ── */}
      {!anonymous && (
      <Pressable
        onPress={handleSignOut}
        disabled={busy !== null}
        style={({ pressed }) => [
          styles.actionBtn,
          (pressed || busy === 'signout') && { opacity: 0.85 },
        ]}
      >
        {busy === 'signout' ? (
          <ActivityIndicator color={colors.text} />
        ) : (
          <Text style={styles.actionBtnText}>{t('account.signOut')}</Text>
        )}
      </Pressable>
      )}

      {/* ── Danger zone ── */}
      <View style={styles.dangerZone}>
        <Text style={styles.dangerLabel}>{t('account.dangerLabel')}</Text>
        <Text style={styles.dangerDesc}>
          {t(anonymous ? 'account.dangerDescAnon' : 'account.dangerDesc')}
        </Text>
        <Pressable
          onPress={handleDelete}
          disabled={busy !== null}
          style={({ pressed }) => [
            styles.deleteBtn,
            (pressed || busy === 'delete') && { opacity: 0.85 },
          ]}
        >
          {busy === 'delete' ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.deleteBtnText}>{anonymous ? t('account.deleteAnonBtn') : t('account.deleteBtn')}</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { paddingBottom: spacing.xxl },

  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: spacing.xxl + spacing.sm,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  backBtn: {
    width: 44, height: 44,
    alignItems: 'center', justifyContent: 'center',
  },
  backBtnText: { fontFamily: fonts.sans, fontSize: 28, color: colors.text, lineHeight: 32 },
  topTitle: { fontFamily: fonts.serif, fontSize: 18, color: colors.text },

  langRow: {
    flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md,
  },
  langBtn: {
    flex: 1,
    paddingVertical: spacing.md, paddingHorizontal: spacing.md,
    backgroundColor: colors.bgLight,
    borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    alignItems: 'center',
  },
  langBtnActive: {
    backgroundColor: colors.accentFill,
    borderColor: colors.accent,
  },
  langBtnText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textSoft },
  langBtnTextActive: { color: colors.accentText, fontWeight: '700' },

  card: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
  },
  cardLabel: {
    fontFamily: fonts.sans, fontSize: 11, fontWeight: '700',
    letterSpacing: 0.8, textTransform: 'uppercase',
    color: colors.textMuted, marginBottom: 4,
  },
  cardValue: {
    fontFamily: fonts.serif, fontSize: 17, color: colors.text,
  },
  feedbackBody: {
    fontFamily: fonts.sans, fontSize: 13, lineHeight: 19,
    color: colors.textSoft, marginTop: 2,
  },
  feedbackEmail: {
    fontFamily: fonts.sans, fontSize: 14, color: colors.text, marginTop: spacing.sm,
  },
  feedbackBtn: {
    flexDirection: 'row', justifyContent: 'center', gap: 10,
    marginTop: spacing.md,
    paddingVertical: spacing.md, paddingHorizontal: spacing.md,
    backgroundColor: colors.accentFill,
    borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.accent,
    alignItems: 'center',
  },
  feedbackBtnText: { fontFamily: fonts.sans, fontSize: 15, fontWeight: '700', color: colors.accentText },

  actionBtn: {
    marginHorizontal: spacing.md, marginTop: spacing.lg,
    padding: spacing.md, alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
  },
  actionBtnText: {
    fontFamily: fonts.sans, fontSize: 15, fontWeight: '600', color: colors.text,
  },

  dangerZone: {
    marginHorizontal: spacing.md,
    marginTop: spacing.xxl,
    padding: spacing.lg,
    backgroundColor: 'rgba(233,69,96,0.06)',
    borderRadius: radius.md,
    borderWidth: 1, borderColor: 'rgba(233,69,96,0.25)',
  },
  dangerLabel: {
    fontFamily: fonts.sans, fontSize: 11, fontWeight: '700',
    letterSpacing: 0.8, textTransform: 'uppercase',
    color: colors.error, marginBottom: spacing.sm,
  },
  dangerDesc: {
    fontFamily: fonts.sans, fontSize: 13, lineHeight: 19,
    color: colors.textSoft, marginBottom: spacing.md,
  },
  deleteBtn: {
    backgroundColor: colors.error,
    paddingVertical: 14,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  deleteBtnText: {
    fontFamily: fonts.sans, fontSize: 15, fontWeight: '700', color: colors.white,
  },
});
