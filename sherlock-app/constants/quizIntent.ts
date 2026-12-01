// ═══════════════════════════════════════════════════════════════
//  One-shot navigation intents for the Quiz tab, each consumed exactly once
//  when the tab gets focus. A module flag rather than route params: the Quiz
//  tab stays mounted, so a param would stick and re-fire.
//   - second opinion: "Ma famille" (Profils) opens it on your own result;
//   - proche: the family map (detective rule 3) opens the "Un proche" choice;
//   - new test: the level cards and locked screens open the choice of who to
//     test (not the last result still on screen).
// ═══════════════════════════════════════════════════════════════

import { router } from 'expo-router';

function oneShot(): readonly [request: () => void, consume: () => boolean] {
  let pending = false;
  return [
    () => { pending = true; },
    () => { const p = pending; pending = false; return p; },
  ] as const;
}

export const [requestSecondOpinion, consumeSecondOpinion] = oneShot();
export const [requestProcheMode, consumeProcheMode] = oneShot();
export const [requestNewTest, consumeNewTest] = oneShot();

/** Open the Quiz tab on the choice of who to test. From a stacked screen
 *  (family map, journal), back to the existing tabs rather than a second
 *  tab bar on top. */
export function openNewTest(fromStack = false): void {
  requestNewTest();
  if (fromStack) router.dismissTo('/quiz' as never);
  else router.navigate('/quiz' as never);
}
