// ═══════════════════════════════════════════════════════════════
//  DEEPEN — two optional steps after a test, for who wants them:
//    - the instinct (preservation / social / one-to-one)
//    - the triptych (one type in each centre: gut, heart, head)
//  The base test (hooks/useAdaptiveQuiz.ts) is untouched: it ends on its
//  result, and these steps start from that result. The game (Testez-vous)
//  stays on the nine types.
//
//  Both steps ask the same thing: three sentences, tap the closest one,
//  then the second. Forced choices, so nobody can say yes to everything.
//  Pure functions only (no React), so they can be simulated and tested.
// ═══════════════════════════════════════════════════════════════

import { statementsByType, type AgeBand, type EnneaType } from './quiz_v3';
import { INSTINCT_STATEMENTS } from './instinctStatements';

export type Instinct = 'preservation' | 'social' | 'bond';
export const INSTINCTS: readonly Instinct[] = ['preservation', 'social', 'bond'];

export type Center = 'gut' | 'heart' | 'head';
export const CENTER_TYPES: Record<Center, readonly EnneaType[]> = {
  gut: [8, 9, 1],
  heart: [2, 3, 4],
  head: [5, 6, 7],
};
const CENTERS: readonly Center[] = ['gut', 'heart', 'head'];

export function centerOf(type: number): Center {
  return CENTERS.find((c) => (CENTER_TYPES[c] as readonly number[]).includes(type)) ?? 'gut';
}

export type DeepenKind = 'instinct' | 'triptych';

/** What the optional steps add to a result (saved next to it). */
export interface Deepening {
  /** The three instincts, strongest first. */
  instincts?: Instinct[];
  /** The two first instincts came out close: both are shown. */
  instinctClose?: boolean;
  /** The three came out level: nothing to name (and nothing saved). */
  instinctEven?: boolean;
  /** [dominant type, second voice, third voice], one per centre. */
  triptych?: number[];
  /** A voice of the triptych whose centre was nearly a draw. */
  triptychSoft?: number[];
}

export interface DeepenOption { id: string; key: string }
export interface DeepenRound {
  options: DeepenOption[];   // always three, in the order shown
  picks: string[];           // option ids in the order tapped, two at most
}

/** Three questions per centre is the best value in simulation: each of the
 *  two voices goes from about 75% right (base test alone) to about 85%. */
const TRIPTYCH_ROUNDS = 3;
const FIRST = 2;
const SECOND = 1;
/** The base test already says something about every type: how much it counts
 *  next to the choices (simulated best value). */
const BASE_WEIGHT = 1.5;
/** Under this margin, the voice is announced as the least clear one. */
const SOFT_MARGIN = 1.5;
/** Six questions name one instinct only with this lead (right about 8 times
 *  out of 10 in simulation). Under it, the two first are shown as close: the
 *  true one is among them 9 times out of 10. The third is never commented. */
const CLEAR_LEAD = 3;

function shuffled<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Rounds ────────────────────────────────────────────────────────

export function buildInstinctRounds(band: AgeBand): DeepenRound[] {
  return shuffled(INSTINCT_STATEMENTS[band]).map((round) => ({
    options: shuffled(INSTINCTS.map((k) => ({ id: round[k].id, key: k }))),
    picks: [],
  }));
}

/** Questions on the two centres the dominant type does not belong to, with
 *  the sentences of the base test that have not been shown yet. */
export function buildTriptychRounds(top: EnneaType, band: AgeBand, seen: ReadonlySet<string>): DeepenRound[] {
  const home = centerOf(top);
  // Fresh sentences first; a type asked a lot in the base test may run short
  // of them, then sentences already seen come back (never twice here).
  const queue = new Map<EnneaType, string[]>();
  for (const c of CENTERS) {
    if (c === home) continue;
    for (const t of CENTER_TYPES[c]) {
      const ids = shuffled(statementsByType(t, band).map((s) => s.id));
      queue.set(t, [...ids.filter((id) => !seen.has(id)), ...ids.filter((id) => seen.has(id))]);
    }
  }
  const rounds: DeepenRound[] = [];
  for (let i = 0; i < TRIPTYCH_ROUNDS; i++) {
    for (const c of CENTERS) {
      if (c === home) continue;
      const options = CENTER_TYPES[c]
        .map((t) => ({ id: queue.get(t)?.[i] ?? '', key: String(t) }))
        .filter((o) => o.id);
      if (options.length === 3) rounds.push({ options: shuffled(options), picks: [] });
    }
  }
  return rounds;
}

export const isRoundDone = (r: DeepenRound): boolean => r.picks.length >= 2;

/** Tap a sentence: ranks it, or takes it out (a second choice left alone
 *  becomes the first). With two already chosen, it takes the second rank. */
export function togglePick(round: DeepenRound, id: string): DeepenRound {
  if (round.picks.includes(id)) return { ...round, picks: round.picks.filter((p) => p !== id) };
  if (round.picks.length >= 2) return { ...round, picks: [round.picks[0], id] };
  return { ...round, picks: [...round.picks, id] };
}

// ── Scoring ───────────────────────────────────────────────────────

function tally(rounds: readonly DeepenRound[]): { points: Map<string, number>; firsts: Map<string, number> } {
  const points = new Map<string, number>();
  const firsts = new Map<string, number>();
  for (const r of rounds) {
    r.picks.forEach((id, rank) => {
      const key = r.options.find((o) => o.id === id)?.key;
      if (!key) return;
      points.set(key, (points.get(key) ?? 0) + (rank === 0 ? FIRST : SECOND));
      if (rank === 0) firsts.set(key, (firsts.get(key) ?? 0) + 1);
    });
  }
  return { points, firsts };
}

export function scoreInstincts(rounds: readonly DeepenRound[]): Pick<Deepening, 'instincts' | 'instinctClose' | 'instinctEven'> {
  const { points, firsts } = tally(rounds);
  const p = (k: Instinct) => points.get(k) ?? 0;
  const f = (k: Instinct) => firsts.get(k) ?? 0;
  const order = [...INSTINCTS].sort((a, b) => (p(b) - p(a)) || (f(b) - f(a)));
  if (p(order[0]) === p(order[2])) return { instincts: undefined, instinctClose: false, instinctEven: true };
  return { instincts: order, instinctEven: false, instinctClose: p(order[0]) - p(order[1]) < CLEAR_LEAD };
}

/** `base`: the scores of the base test, in points (one test is about 12). */
export function scoreTriptych(
  top: EnneaType,
  base: Readonly<Record<number, number>>,
  rounds: readonly DeepenRound[],
): Pick<Deepening, 'triptych' | 'triptychSoft'> {
  const { points } = tally(rounds);
  const home = centerOf(top);
  const prior = (t: number) => Math.max(0, base[t] ?? 0);
  const total = (t: number) => BASE_WEIGHT * prior(t) + (points.get(String(t)) ?? 0);
  const soft: number[] = [];
  const voices = CENTERS.filter((c) => c !== home).map((c) => {
    const [a, b] = [...CENTER_TYPES[c]].sort((x, y) => (total(y) - total(x)) || (prior(y) - prior(x)));
    if (total(a) - total(b) < SOFT_MARGIN) soft.push(a);
    return a;
  });
  // The choices compare types of ONE centre: which voice comes second is for
  // the base test to say, where every type was rated on the same scale.
  voices.sort((a, b) => (prior(b) - prior(a)) || (total(b) - total(a)));
  return { triptych: [top, ...voices], triptychSoft: soft };
}

/** What is kept on the account (the display notes are not). */
export function stepsToSave(s: Deepening): { instincts?: string[]; triptych?: number[] } {
  return {
    ...(s.instincts ? { instincts: s.instincts } : {}),
    ...(s.triptych ? { triptych: s.triptych } : {}),
  };
}

/** Key of the sheet: the three types in ascending order ("145"). */
export function triptychKey(types: readonly number[]): string {
  return [...types].sort((a, b) => a - b).join('');
}

/** The 27 combinations, in ascending order. */
export const TRIPTYCH_KEYS: readonly string[] = CENTER_TYPES.gut
  .flatMap((g) => CENTER_TYPES.heart.flatMap((h) => CENTER_TYPES.head.map((m) => triptychKey([g, h, m]))))
  .sort();

/** Saved data is read back as is: keep only what still makes sense. */
export function readInstinct(v: unknown): Instinct | null {
  const first = Array.isArray(v) ? v[0] : null;
  return INSTINCTS.includes(first as Instinct) ? (first as Instinct) : null;
}
export function readTriptych(v: unknown, top: number | null | undefined): number[] | null {
  if (!Array.isArray(v) || v.length !== 3 || v[0] !== top) return null;
  const types = v.map(Number);
  return TRIPTYCH_KEYS.includes(triptychKey(types)) ? types : null;
}
