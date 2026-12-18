// ═══════════════════════════════════════════════════════════════
//  PRIVACY POLICY — the public page, opened inside the app
//
//  App Store guideline 5.1.1(i) asks for an easy way to read the
//  policy from within the app, not only on the store page.
// ═══════════════════════════════════════════════════════════════

import { Linking } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

export const PRIVACY_URL = 'https://tdeillon-sketch.github.io/Sherlock/privacy.html';

export async function openPrivacyPolicy(): Promise<void> {
  try {
    await WebBrowser.openBrowserAsync(PRIVACY_URL);
  } catch {
    Linking.openURL(PRIVACY_URL).catch(() => {});
  }
}
