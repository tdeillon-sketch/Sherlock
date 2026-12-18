// One-shot: the two people to show when the Duo tab gets focus (asked from
// the family map or a profile). Same reason as constants/quizIntent.ts: the
// tab stays mounted, so a route param would stick and fire again.

import { router } from 'expo-router';

let pending: [string, string] | null = null;

export function consumeDuo(): [string, string] | null {
  const pair = pending;
  pending = null;
  return pair;
}

/** Open the Duo of two saved people (their ids). */
export function openDuo(a: string, b: string, fromStack = false): void {
  pending = [a, b];
  if (fromStack) router.dismissTo('/duo' as never);
  else router.navigate('/duo' as never);
}
