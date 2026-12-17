// ═══════════════════════════════════════════════════════════════
//  DEEPEN — two optional steps after a test, for who wants them:
//    - the instinct (preservation / social / one-to-one)
//    - the triptych (one type in each centre: gut, heart, head)
//  The base test (hooks/useAdaptiveQuiz.ts) is untouched: it ends on its
//  result, and these steps start from that result. The game (Testez-vous)
//  stays on the nine types.
//
//  Both steps ask the same way: one everyday situation, three short answers,
//  one tap. When two answers stay close, a few more questions are asked to
//  tell them apart (constants/deepenQuestions.ts holds them, best first).
//  Pure functions only (no React), so they can be simulated and tested.
// ═══════════════════════════════════════════════════════════════

import type { AgeBand, EnneaType } from './quiz_v3';
import { DEEPEN_QUESTIONS, type DeepenQuestion } from './deepenQuestions';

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
  /** A centre says nothing, neither here nor in the base test: no triptych. */
  triptychEven?: boolean;
  /** A voice of the triptych whose centre was nearly a draw. */
  triptychSoft?: number[];
}

/** A question as it is shown: its three answers in a drawn order. */
export interface ShownQuestion { question: DeepenQuestion; keys: string[] }
/** The questions that settle one thing: the instinct, or the type of a centre. */
export interface DeepenGroup {
  center: Center | null;
  /** Always asked. */
  base: ShownQuestion[];
  /** Asked one by one, only while the two first answers stay close. */
  extra: ShownQuestion[];
  /** What the base test already says about each answer, in points. */
  prior: Record<string, number>;
  /** Lead, in points, from which the first answer is clear. */
  clear: number;
}
/** Question id → the answer tapped, or null for "I don't know". */
export type DeepenAnswers = Readonly<Record<string, string | null>>;

/** One tap is worth this many points. */
const PICK = 2;
/** Always asked, then at most this many more when it is close. In simulation
 *  this does as well as ranking two sentences out of three did, with one tap
 *  instead of two: about 8 right out of 10 for both steps. */
const INSTINCT_BASE = 6;
const CENTER_BASE = 3;
/** One instinct is named alone from two taps ahead. Under it, the two first
 *  are shown as close. The third is never commented. */
const INSTINCT_CLEAR = 2 * PICK;
/** In a centre, the base test speaks too: how much it counts next to the taps,
 *  and the lead under which the voice is announced as the least clear one. */
const BASE_WEIGHT = 1.2;
const CENTER_CLEAR = 2;

function shuffled<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Questions ─────────────────────────────────────────────────────

function group(
  list: readonly DeepenQuestion[], baseCount: number,
  rest: Pick<DeepenGroup, 'center' | 'prior' | 'clear'>,
): DeepenGroup {
  const show = (question: DeepenQuestion): ShownQuestion => ({ question, keys: shuffled(Object.keys(question.answers)) });
  return {
    ...rest,
    base: shuffled(list.slice(0, baseCount)).map(show),
    extra: list.slice(baseCount).map(show),
  };
}

export function buildInstinctGroups(band: AgeBand): DeepenGroup[] {
  return [group(DEEPEN_QUESTIONS[band].instinct, INSTINCT_BASE, { center: null, prior: {}, clear: INSTINCT_CLEAR })];
}

/** The two centres the dominant type does not belong to.
 *  `base`: the scores of the base test, in points (one test is about 12). */
export function buildTriptychGroups(
  top: EnneaType, band: AgeBand, base: Readonly<Record<number, number>>,
): DeepenGroup[] {
  return CENTERS.filter((c) => c !== centerOf(top)).map((center) => group(
    DEEPEN_QUESTIONS[band][center], CENTER_BASE,
    {
      center, clear: CENTER_CLEAR,
      prior: Object.fromEntries(CENTER_TYPES[center].map((t) => [String(t), BASE_WEIGHT * Math.max(0, base[t] ?? 0)])),
    },
  ));
}

// ── Scoring ───────────────────────────────────────────────────────

interface Ranking { order: string[]; points: Record<string, number>; lead: number }

/** Answers of a group, strongest first. Level points: the latest tap decides. */
function rank(g: DeepenGroup, asked: readonly ShownQuestion[], answers: DeepenAnswers): Ranking {
  const keys = Object.keys(g.base[0]?.question.answers ?? {});
  const points: Record<string, number> = Object.fromEntries(keys.map((k) => [k, g.prior[k] ?? 0]));
  const latest: Record<string, number> = {};
  asked.forEach((s, i) => {
    const key = answers[s.question.id];
    if (key == null || !(key in points)) return;
    points[key] += PICK;
    latest[key] = i + 1;
  });
  const order = [...keys].sort((a, b) => (points[b] - points[a]) || ((latest[b] ?? 0) - (latest[a] ?? 0)));
  return { order, points, lead: points[order[0]] - points[order[1]] };
}

/** The questions of a group, given the answers so far: the base ones, then
 *  one more each time everything is answered and still close. */
function askedIn(g: DeepenGroup, answers: DeepenAnswers): ShownQuestion[] {
  const asked = [...g.base];
  for (const next of g.extra) {
    const open = asked.some((s) => answers[s.question.id] === undefined);
    if (open || rank(g, asked, answers).lead >= g.clear) break;
    asked.push(next);
  }
  return asked;
}

export interface DeepenStep extends ShownQuestion { center: Center | null; isExtra: boolean }

/** Every question to ask, in order, given the answers so far. The first one
 *  without an answer is the one to show; none left means the step is done. */
export function deepenPath(groups: readonly DeepenGroup[], answers: DeepenAnswers): DeepenStep[] {
  return groups.flatMap((g) => askedIn(g, answers).map((s, i) => ({ ...s, center: g.center, isExtra: i >= g.base.length })));
}

export function scoreInstincts(
  groups: readonly DeepenGroup[], answers: DeepenAnswers,
): Pick<Deepening, 'instincts' | 'instinctClose' | 'instinctEven'> {
  const g = groups[0];
  const { order, points, lead } = rank(g, askedIn(g, answers), answers);
  if (points[order[0]] === points[order[2]]) return { instincts: undefined, instinctClose: false, instinctEven: true };
  return { instincts: order as Instinct[], instinctEven: false, instinctClose: lead < g.clear };
}

export function scoreTriptych(
  top: EnneaType, groups: readonly DeepenGroup[], answers: DeepenAnswers,
): Pick<Deepening, 'triptych' | 'triptychSoft' | 'triptychEven'> {
  const voices = groups.map((g) => {
    const { order, points, lead } = rank(g, askedIn(g, answers), answers);
    return { type: Number(order[0]), prior: g.prior[order[0]] ?? 0, points: points[order[0]], soft: lead < g.clear, even: points[order[0]] === points[order[2]] };
  });
  // Only "I don't know" in a centre the base test says nothing about.
  if (voices.some((v) => v.even)) return { triptych: undefined, triptychSoft: [], triptychEven: true };
  // The questions compare types of ONE centre: which voice comes second is for
  // the base test to say, where every type was rated on the same scale.
  voices.sort((a, b) => (b.prior - a.prior) || (b.points - a.points));
  return { triptych: [top, ...voices.map((v) => v.type)], triptychEven: false, triptychSoft: voices.filter((v) => v.soft).map((v) => v.type) };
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
