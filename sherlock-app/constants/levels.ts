// ═══════════════════════════════════════════════════════════════
//  LEVELS. Everything is free; the app opens in three steps so a new
//  parent is not faced with everything at once.
//    1. Accueil + Quiz (yourself or your child). No account.
//    2. After a first test: the nine profiles, Duo, and typing someone
//       close (an account is asked only to SAVE them).
//    3. After a second person is typed: the family map (it needs two
//       people), the game and Mon journal ("Testez-vous").
//  Parts not open yet stay visible, greyed: they open on a screen that
//  says which test opens them (components/LockedFeature). The Home screen
//  has one "next level" card. Installs from before levels keep everything
//  open.
//  Stored on the phone only (never sent): the level and two counters.
// ═══════════════════════════════════════════════════════════════

import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUserData, hasJournalEntriesRemote } from './firebase';

export type Level = 1 | 2 | 3;

/** Level at which each part of the app opens. */
export const FEATURE_LEVEL = {
  proche: 2,
  profiles: 2,
  duo: 2,
  familyMap: 3,
  game: 3,
  journal: 3,
} as const satisfies Record<string, Level>;
export type Feature = keyof typeof FEATURE_LEVEL;

export interface LevelState {
  level: Level;
  /** Your own test is done (retaking it never counts as another person). */
  self: boolean;
  /** Tests about someone else (child, close adult), each one counted. */
  others: number;
  /** Account already read on this phone (read once, not at every launch). */
  syncedUid?: string;
}

const KEY = 'levels:v1';

// Open until read from the phone: never lock anyone out on a storage error.
let state: LevelState = { level: 3, self: false, others: 0 };
const listeners = new Set<() => void>();

let markReady: () => void = () => {};
const ready = new Promise<void>((r) => { markReady = r; });

function set(next: LevelState): void {
  state = next;
  AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  listeners.forEach((l) => l());
}

function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

const asLevel = (n: unknown): Level => (n === 1 || n === 2 || n === 3 ? n : 3);

/** Level reached with these tests. */
function levelFor(self: boolean, others: number): Level {
  const persons = (self ? 1 : 0) + others;
  return persons >= 2 ? 3 : persons >= 1 ? 2 : 1;
}

/** Read once at launch, before any screen shows (RootLayout).
 *  `existingInstall`: the onboarding was already seen, so the app was in use
 *  before levels existed and keeps everything open. */
export async function initLevels(existingInstall: boolean): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      state = {
        level: asLevel(p?.level),
        self: !!p?.self,
        others: Math.max(0, Number(p?.others) || 0),
        ...(typeof p?.syncedUid === 'string' ? { syncedUid: p.syncedUid } : {}),
      };
    } else {
      set({ level: existingInstall ? 3 : 1, self: false, others: 0 });
    }
  } catch {
    // Unreadable: stays open (the default above).
  } finally {
    markReady();
  }
}

export function getLevel(): Level {
  return state.level;
}

export function useLevel(): Level {
  return useSyncExternalStore(subscribe, () => state.level);
}

export function useLevelState(): LevelState {
  return useSyncExternalStore(subscribe, () => state);
}

export function isUnlocked(feature: Feature, level: Level): boolean {
  return level >= FEATURE_LEVEL[feature];
}

/** Whether a part of the app is open, re-rendering when the level changes. */
export function useUnlocked(feature: Feature): boolean {
  return isUnlocked(feature, useLevel());
}

/** A quiz result was reached (once per result). Returns the level that just
 *  opened, or null. */
export function recordTypedPerson(kind: 'self' | 'other'): Level | null {
  const self = state.self || kind === 'self';
  const others = kind === 'other' ? Math.min(state.others + 1, 99) : state.others;
  const level = Math.max(state.level, levelFor(self, others)) as Level;
  if (level === state.level && self === state.self && others === state.others) return null;
  const opened = level > state.level ? level : null;
  set({ ...state, level, self, others });
  return opened;
}

/** Signed in to an account (a new phone, a reinstall): what it already holds
 *  counts. Only ever opens more. Read once per account on this phone (so the
 *  admin reset holds across launches); `force` right after a sign-in, once
 *  what was done without an account has been merged into it. */
export async function syncLevelFromAccount(uid: string, opts: { force?: boolean } = {}): Promise<void> {
  await ready;
  if (state.level === 3) return;
  if (!opts.force && state.syncedUid === uid) return;
  const data: any = await getUserData(uid).catch(() => null);
  if (!data) {
    // Not read (offline): read it again at the next launch.
    if (opts.force && state.syncedUid === uid) {
      const rest: LevelState = { ...state };
      delete rest.syncedUid;
      set(rest);
    }
    return;
  }
  const arr = (x: any): any[] => (Array.isArray(x) ? x : []);
  const results = arr(data.quizResults);
  const profiles = arr(data.childProfiles);
  const self = results.some((r) => r?.mode === 'adulte');
  // A child's test is saved in the results AND, once named, as a profile.
  const childTests = results.filter((r) => r && r.mode !== 'adulte').length;
  const children = profiles.filter((p) => p?.kind !== 'adult').length;
  const adults = profiles.filter((p) => p?.kind === 'adult').length;
  const others = Math.max(childTests, children) + adults;
  let used = arr(data.dossierProgress?.completedCases).length > 0 || arr(data.badges).length > 0;
  if (!used && levelFor(self, others) < 3) {
    used = await hasJournalEntriesRemote(uid).catch(() => false);
  }
  if (getLevel() === 3) return; // raised meanwhile (a quiz result)
  // Math.max, not a sum: the account usually already holds this phone's tests.
  const nextSelf = state.self || self;
  const nextOthers = Math.max(state.others, others);
  const level = Math.max(state.level, levelFor(nextSelf, nextOthers), used ? 3 : 1) as Level;
  set({ level, self: nextSelf, others: nextOthers, syncedUid: uid });
}

/** Admin only, to test the levels again from the start. `uid`: the
 *  signed-in account, not read again at the next launch (only after a new
 *  sign-in). */
export function resetLevels(uid?: string): void {
  const syncedUid = uid ?? state.syncedUid;
  set({ level: 1, self: false, others: 0, ...(syncedUid ? { syncedUid } : {}) });
}
